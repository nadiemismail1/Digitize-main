import { Event } from '../models/Event.js';

// Archive all events whose endDate has passed
export const archivePastEvents = async (req, res, next) => {
  try {
    const now = new Date();
    const result = await Event.updateMany(
      {
        endDate: { $lt: now },
        archived: { $ne: true }
      },
      {
        $set: {
          archived: true,
          archivedAt: now,
          archivedBy: req.user.id
        }
      }
    );
    res.json({ message: 'Archived past events', matched: result.matchedCount || result.n, modified: result.modifiedCount || result.nModified });
  } catch (err) {
    next(err);
  }
};
import QRCode from 'qrcode';
import BazaarApplication from '../models/BazaarApplication.js';
import BoothApplication from '../models/BoothApplication.js';
import { sendMail } from '../config/mailer.js';

const VENDOR_FIELDS = 'firstName lastName email companyName name';
const BAZAAR_FIELDS = 'title location startDate endDate description';

export const getApprovedVendorApplications = async (req, res, next) => {
  try {
    const [bazaarApplications, boothApplications] = await Promise.all([
      BazaarApplication.find({ status: 'approved' })
        .populate('vendor', VENDOR_FIELDS)
        .populate('bazaar', BAZAAR_FIELDS)
        .lean(),
      BoothApplication.find({ status: { $in: ['approved', 'active'] } })
        .populate('vendor', VENDOR_FIELDS)
        .lean()
    ]);

    const formattedBazaar = bazaarApplications.map(application => ({
      _id: application._id,
      type: 'bazaar',
      status: application.status,
      vendor: application.vendor,
      event: application.bazaar,
      boothSize: application.boothSize,
      attendingIndividuals: application.attendingIndividuals,
      notes: application.notes,
      updatedAt: application.updatedAt,
      createdAt: application.createdAt
    }));

    const formattedBooth = boothApplications.map(application => ({
      _id: application._id,
      type: 'booth',
      status: application.status,
      vendor: application.vendor,
      boothSize: application.boothSize,
      attendingIndividuals: application.attendingIndividuals,
      duration: application.duration,
      location: application.location,
      notes: application.notes,
      updatedAt: application.updatedAt,
      createdAt: application.createdAt
    }));

    const combined = [...formattedBazaar, ...formattedBooth].sort((a, b) => {
      const aDate = new Date(a.updatedAt || a.createdAt).getTime();
      const bDate = new Date(b.updatedAt || b.createdAt).getTime();
      return bDate - aDate;
    });

    res.json(combined);
  } catch (error) {
    next(error);
  }
};

export const sendVendorAccessQr = async (req, res, next) => {
  try {
    const { applicationId, applicationType, recipientEmail } = req.body;

    if (!applicationId || !applicationType) {
      return res.status(400).json({ message: 'applicationId and applicationType are required' });
    }

    const normalizedType = applicationType.toLowerCase();
    if (!['bazaar', 'booth'].includes(normalizedType)) {
      return res.status(400).json({ message: 'applicationType must be either bazaar or booth' });
    }

    const isBazaar = normalizedType === 'bazaar';
    const Model = isBazaar ? BazaarApplication : BoothApplication;

    let query = Model.findById(applicationId).populate('vendor', VENDOR_FIELDS);
    if (isBazaar) {
      query = query.populate('bazaar', BAZAAR_FIELDS);
    }

    const application = await query;
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    const allowedStatuses = isBazaar ? ['approved'] : ['approved', 'active'];
    if (!allowedStatuses.includes(application.status)) {
      return res.status(400).json({ message: 'Only approved applications can receive QR codes' });
    }

    const qrPayload = {
      type: normalizedType,
      applicationId: application._id,
      vendorId: application.vendor?._id,
      vendorEmail: application.vendor?.email,
      companyName: application.vendor?.companyName,
      eventTitle: isBazaar ? application.bazaar?.title : 'Platform Booth',
      issuedAt: new Date().toISOString()
    };

    const qrBuffer = await QRCode.toBuffer(JSON.stringify(qrPayload), {
      errorCorrectionLevel: 'M',
      type: 'png',
      width: 350,
      margin: 1
    });

    const qrCid = `vendor-access-${application._id}@digitize`;

    const primaryRecipient = recipientEmail || application.vendor?.email;

    await sendMail({
      to: primaryRecipient,
      subject: `Access QR Code - ${qrPayload.eventTitle}`,
      html: `
        <p>Dear ${application.vendor?.firstName || 'Vendor'},</p>
        <p>Your application has been approved. Use the QR code below to allow your external visitors to enter the campus.</p>
        <p><strong>Details:</strong></p>
        <ul>
          <li>Company: ${application.vendor?.companyName || 'N/A'}</li>
          <li>Type: ${isBazaar ? 'Bazaar Participation' : 'Platform Booth'}</li>
          ${isBazaar && application.bazaar ? `<li>Event: ${application.bazaar.title}</li>` : ''}
        </ul>
        <p style="text-align:center;">
          <img src="cid:${qrCid}" alt="Vendor Access QR" style="max-width:320px;" />
        </p>
        <p>Please share this QR code only with authorized visitors.</p>
        <p>Regards,<br/>Events Office</p>
      `,
      attachments: [
        {
          filename: 'vendor-access-qr.png',
          content: qrBuffer,
          contentType: 'image/png',
          cid: qrCid
        }
      ]
    });

    res.json({ message: 'QR code sent successfully', sentTo: primaryRecipient });
  } catch (error) {
    next(error);
  }
};

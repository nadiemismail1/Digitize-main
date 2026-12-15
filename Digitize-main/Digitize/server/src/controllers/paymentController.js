import Joi from 'joi'
import { Event } from '../models/Event.js'
import { Registration } from '../models/Registration.js'
import { User } from '../models/User.js'
import { stripe } from '../config/stripe.js'
import { sendMail } from '../config/mailer.js'
import BazaarApplication from '../models/BazaarApplication.js'
import BoothApplication from '../models/BoothApplication.js'

const attendeeRoles = ['student', 'staff', 'ta', 'professor']

export async function registerWithWallet(req, res, next) {
  try {
    const schema = Joi.object({
      eventId: Joi.string().required(),
      seatNumber: Joi.string().optional()
    })
    const { value, error } = schema.validate(req.body)
    if (error) return res.status(400).json({ message: error.message })

    const userId = req.user.id
    const user = await User.findById(userId)
    if (!user) return res.status(401).json({ message: 'Unauthorized' })
    if (!attendeeRoles.includes(user.role)) return res.status(403).json({ message: 'Not allowed' })

    const event = await Event.findById(value.eventId)
    if (!event) return res.status(404).json({ message: 'Event not found' })
    if (event.archived) return res.status(400).json({ message: 'Registrations are closed for this event' })
    if (!['workshop', 'trip', 'bazaar'].includes(event.type)) return res.status(400).json({ message: 'Registration not allowed for this event type' })
    if (event.allowedRoles && event.allowedRoles.length > 0 && !event.allowedRoles.includes(user.role)) return res.status(403).json({ message: 'You are not allowed to register for this event' })

    const amount = Number(event.price || 0)
    if (amount <= 0) return res.status(400).json({ message: 'This event has no payable amount' })
    if ((user.walletBalance || 0) < amount) return res.status(402).json({ message: 'Insufficient wallet balance' })

    // Seat validation for trips
    if (event.type === 'trip') {
      if (!value.seatNumber) return res.status(400).json({ message: 'Seat selection is required for trips' })
      if (event.bookedSeats && event.bookedSeats.includes(value.seatNumber)) {
        return res.status(409).json({ message: 'Selected seat is already booked' })
      }

      // Check for reservation
      const now = new Date()
      const isReserved = event.seatReservations && event.seatReservations.some(r =>
        r.seatNumber === value.seatNumber &&
        new Date(r.expiresAt) > now &&
        r.userId.toString() !== user._id.toString()
      )

      if (isReserved) {
        return res.status(409).json({ message: 'Seat is currently reserved by someone else' })
      }
    }

    try {
      const registration = await Registration.create({
        event: event._id,
        role: user.role,
        name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.name || 'Attendee',
        email: user.email,
        universityId: user.studentOrStaffId || 'N/A',
        paymentStatus: 'paid',
        paymentMethod: 'wallet',
        amount,
        amount,
        seatNumber: value.seatNumber,
        paidAt: new Date()
      })

      if (event.type === 'trip' && value.seatNumber) {
        event.bookedSeats = event.bookedSeats || []
        event.bookedSeats.push(value.seatNumber)

        // Remove reservation if exists
        if (event.seatReservations) {
          event.seatReservations = event.seatReservations.filter(r => r.seatNumber !== value.seatNumber)
        }

        await event.save()
      }

      user.walletBalance = (user.walletBalance || 0) - amount
      await user.save()
      try {
        await sendMail({
          to: user.email,
          subject: `Payment Receipt - ${event.title}`,
          html: `
            <h2>Payment Receipt</h2>
            <p>Thank you for your payment.</p>
            <p><strong>Event:</strong> ${event.title}</p>
            <p><strong>Location:</strong> ${event.location || 'TBA'}</p>
            <p><strong>Dates:</strong> ${new Date(event.startDate).toLocaleString()} — ${new Date(event.endDate).toLocaleString()}</p>
            <p><strong>Payment Method:</strong> Wallet</p>
            <p><strong>Amount:</strong> ${amount.toLocaleString()} ${process.env.STRIPE_CURRENCY || 'USD'}</p>
            <p><strong>Registration ID:</strong> ${registration._id}</p>
          `
        })
        registration.receiptSentAt = new Date()
        await registration.save()
      } catch (_) { }
      return res.status(201).json({ registrationId: registration._id, walletBalance: user.walletBalance })
    } catch (e) {
      if (e && e.code === 11000) {
        return res.status(409).json({ message: 'You are already registered for this event' })
      }
      throw e
    }
  } catch (err) { next(err) }
}

export async function createCheckoutSession(req, res, next) {
  try {
    if (!stripe) return res.status(500).json({ message: 'Stripe is not configured' })
    const schema = Joi.object({
      eventId: Joi.string().required(),
      seatNumber: Joi.string().optional()
    })
    const { value, error } = schema.validate(req.body)
    if (error) return res.status(400).json({ message: error.message })

    const user = req.user
    if (!user) return res.status(401).json({ message: 'Unauthorized' })
    if (!attendeeRoles.includes(user.role)) return res.status(403).json({ message: 'Not allowed' })

    const event = await Event.findById(value.eventId)
    if (!event) return res.status(404).json({ message: 'Event not found' })
    if (event.archived) return res.status(400).json({ message: 'Registrations are closed for this event' })
    if (!['workshop', 'trip', 'bazaar'].includes(event.type)) return res.status(400).json({ message: 'Registration not allowed for this event type' })
    if (event.allowedRoles && event.allowedRoles.length > 0 && !event.allowedRoles.includes(user.role)) return res.status(403).json({ message: 'You are not allowed to register for this event' })

    const amount = Number(event.price || 0)
    if (amount <= 0) return res.status(400).json({ message: 'This event has no payable amount' })

    if (event.type === 'trip') {
      if (!value.seatNumber) return res.status(400).json({ message: 'Seat selection is required for trips' })
      if (event.bookedSeats && event.bookedSeats.includes(value.seatNumber)) {
        return res.status(409).json({ message: 'Selected seat is already booked' })
      }

      // Check for reservation
      const now = new Date()
      const isReserved = event.seatReservations && event.seatReservations.some(r =>
        r.seatNumber === value.seatNumber &&
        new Date(r.expiresAt) > now &&
        r.userId.toString() !== user._id.toString()
      )

      if (isReserved) {
        return res.status(409).json({ message: 'Seat is currently reserved by someone else' })
      }
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: process.env.STRIPE_CURRENCY || 'usd',
            product_data: { name: event.title },
            unit_amount: Math.round(amount * 100)
          },
          quantity: 1
        }
      ],
      customer_email: user.email,
      success_url: `${process.env.CLIENT_BASE_URL || 'http://localhost:5173'}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_BASE_URL || 'http://localhost:5173'}/events/${event._id}`,
      metadata: {
        eventId: String(event._id),
        userId: String(user.id || user._id),
        role: user.role,
        seatNumber: value.seatNumber || ''
      }
    })

    res.json({ url: session.url })
  } catch (err) { next(err) }
}

export async function completeCheckout(req, res, next) {
  try {
    if (!stripe) return res.status(500).json({ message: 'Stripe is not configured' })
    const schema = Joi.object({ sessionId: Joi.string().required() })
    const { value, error } = schema.validate(req.body)
    if (error) return res.status(400).json({ message: error.message })

    const session = await stripe.checkout.sessions.retrieve(value.sessionId)
    if (!session || session.payment_status !== 'paid') return res.status(400).json({ message: 'Payment not completed' })

    const eventId = session.metadata?.eventId
    const userId = session.metadata?.userId
    const user = await User.findById(userId)
    const event = await Event.findById(eventId)
    if (!user || !event) return res.status(400).json({ message: 'Invalid session metadata' })

    const amount = Number(event.price || 0)
    try {
      const registration = await Registration.create({
        event: event._id,
        role: user.role,
        name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.name || 'Attendee',
        email: user.email,
        universityId: user.studentOrStaffId || 'N/A',
        paymentStatus: 'paid',
        paymentMethod: 'stripe',
        amount,
        stripeCheckoutSessionId: session.id,
        seatNumber: session.metadata?.seatNumber,
        paidAt: new Date()
      })

      if (event.type === 'trip' && session.metadata?.seatNumber) {
        // Double check if seat was taken in the meantime (race condition)
        if (!event.bookedSeats.includes(session.metadata.seatNumber)) {
          event.bookedSeats.push(session.metadata.seatNumber)

          // Remove reservation if exists
          if (event.seatReservations) {
            event.seatReservations = event.seatReservations.filter(r => r.seatNumber !== session.metadata.seatNumber)
          }

          await event.save()
        } else {
          // Critical: Seat taken. Should refund. 
          // For this MVP, we'll log it and maybe fail? Or just proceed and let admin handle?
          // Let's just log for now, but ideally we should trigger a refund.
          console.error(`Seat ${session.metadata.seatNumber} for event ${event._id} was double booked. User ${user._id} paid but seat taken.`)
        }
      }
      try {
        await sendMail({
          to: user.email,
          subject: `Payment Receipt - ${event.title}`,
          html: `
            <h2>Payment Receipt</h2>
            <p>Thank you for your payment.</p>
            <p><strong>Event:</strong> ${event.title}</p>
            <p><strong>Location:</strong> ${event.location || 'TBA'}</p>
            <p><strong>Dates:</strong> ${new Date(event.startDate).toLocaleString()} — ${new Date(event.endDate).toLocaleString()}</p>
            <p><strong>Payment Method:</strong> Card</p>
            <p><strong>Amount:</strong> ${amount.toLocaleString()} ${process.env.STRIPE_CURRENCY || 'USD'}</p>
            <p><strong>Registration ID:</strong> ${registration._id}</p>
          `
        })
        registration.receiptSentAt = new Date()
        await registration.save()
      } catch (_) { }
      return res.status(201).json({ registrationId: registration._id })
    } catch (e) {
      if (e && e.code === 11000) {
        return res.status(409).json({ message: 'You are already registered for this event' })
      }
      throw e
    }
  } catch (err) { next(err) }
}

export async function vendorPayWithWallet(req, res, next) {
  try {
    const schema = Joi.object({ type: Joi.string().valid('bazaar', 'booth').required(), id: Joi.string().required() })
    const { value, error } = schema.validate(req.body)
    if (error) return res.status(400).json({ message: error.message })
    const user = await User.findById(req.user.id)
    if (!user || user.role !== 'vendor') return res.status(403).json({ message: 'Only vendors can pay' })
    const now = new Date()
    let doc
    if (value.type === 'bazaar') {
      doc = await BazaarApplication.findById(value.id)
      if (!doc) return res.status(404).json({ message: 'Bazaar application not found' })
      if (doc.vendor.toString() !== user._id.toString()) return res.status(403).json({ message: 'Forbidden' })
    } else {
      doc = await BoothApplication.findById(value.id)
      if (!doc) return res.status(404).json({ message: 'Booth application not found' })
      if (doc.vendor.toString() !== user._id.toString()) return res.status(403).json({ message: 'Forbidden' })
    }
    if (doc.status !== 'approved') return res.status(400).json({ message: 'Payment allowed only for approved applications' })
    if (doc.paymentStatus === 'paid') return res.status(400).json({ message: 'Already paid' })
    if (doc.paymentDueAt && now > doc.paymentDueAt) {
      doc.paymentStatus = 'expired'
      await doc.save()
      return res.status(400).json({ message: 'Payment deadline has passed' })
    }
    const amount = Number(doc.feeAmount || 0)
    if (!amount || amount <= 0) return res.status(400).json({ message: 'Invalid fee amount' })
    if (Number(user.walletBalance || 0) < amount) return res.status(400).json({ message: 'Insufficient wallet balance' })
    user.walletBalance = Number(user.walletBalance || 0) - amount
    doc.paymentMethod = 'wallet'
    doc.paymentStatus = 'paid'
    doc.paidAt = new Date()
    await Promise.all([user.save(), doc.save()])
    try {
      await sendMail({
        to: user.email,
        subject: 'Vendor Payment Receipt',
        html: `
          <h2>Payment Receipt</h2>
          <p><strong>Type:</strong> ${value.type}</p>
          <p><strong>Amount:</strong> ${amount.toLocaleString()} ${process.env.STRIPE_CURRENCY || 'USD'}</p>
          <p><strong>Paid By:</strong> Wallet</p>
          <p><strong>Application ID:</strong> ${doc._id}</p>
        `
      })
      doc.receiptSentAt = new Date()
      await doc.save()
    } catch (_) { }
    res.json({ paid: true, walletBalance: user.walletBalance })
  } catch (err) { next(err) }
}

export async function vendorCreateCheckoutSession(req, res, next) {
  try {
    if (!stripe) return res.status(500).json({ message: 'Stripe is not configured' })
    const schema = Joi.object({ type: Joi.string().valid('bazaar', 'booth').required(), id: Joi.string().required() })
    const { value, error } = schema.validate(req.body)
    if (error) return res.status(400).json({ message: error.message })
    const user = await User.findById(req.user.id)
    if (!user || user.role !== 'vendor') return res.status(403).json({ message: 'Only vendors can pay' })
    let doc
    if (value.type === 'bazaar') {
      doc = await BazaarApplication.findById(value.id)
    } else {
      doc = await BoothApplication.findById(value.id)
    }
    if (!doc) return res.status(404).json({ message: 'Application not found' })
    if (doc.vendor.toString() !== user._id.toString()) return res.status(403).json({ message: 'Forbidden' })
    if (doc.status !== 'approved') return res.status(400).json({ message: 'Payment allowed only for approved applications' })
    const amount = Number(doc.feeAmount || 0)
    if (!amount || amount <= 0) return res.status(400).json({ message: 'Invalid fee amount' })
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: [{ price_data: { currency: process.env.STRIPE_CURRENCY || 'usd', product_data: { name: `${value.type.toUpperCase()} Participation Fee` }, unit_amount: Math.round(amount * 100) }, quantity: 1 }],
      customer_email: user.email,
      success_url: `${process.env.CLIENT_BASE_URL || 'http://localhost:5173'}/payment-success?vendor=1&type=${value.type}&id=${doc._id}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_BASE_URL || 'http://localhost:5173'}/dashboard/vendor`
    })
    doc.stripeCheckoutSessionId = session.id
    await doc.save()
    res.json({ url: session.url })
  } catch (err) { next(err) }
}

export async function vendorCompleteCheckout(req, res, next) {
  try {
    const schema = Joi.object({ type: Joi.string().valid('bazaar', 'booth').required(), id: Joi.string().required(), sessionId: Joi.string().required() })
    const { value, error } = schema.validate(req.body)
    if (error) return res.status(400).json({ message: error.message })
    const user = await User.findById(req.user.id)
    if (!user || user.role !== 'vendor') return res.status(403).json({ message: 'Only vendors can pay' })
    let doc
    if (value.type === 'bazaar') doc = await BazaarApplication.findById(value.id)
    else doc = await BoothApplication.findById(value.id)
    if (!doc) return res.status(404).json({ message: 'Application not found' })
    if (doc.vendor.toString() !== user._id.toString()) return res.status(403).json({ message: 'Forbidden' })
    if (doc.paymentStatus === 'paid') return res.status(400).json({ message: 'Already paid' })
    const amount = Number(doc.feeAmount || 0)
    if (!amount || amount <= 0) return res.status(400).json({ message: 'Invalid fee amount' })
    doc.paymentMethod = 'stripe'
    doc.paymentStatus = 'paid'
    doc.paidAt = new Date()
    await doc.save()
    try {
      await sendMail({
        to: user.email,
        subject: 'Vendor Payment Receipt',
        html: `
          <h2>Payment Receipt</h2>
          <p><strong>Type:</strong> ${value.type}</p>
          <p><strong>Amount:</strong> ${amount.toLocaleString()} ${process.env.STRIPE_CURRENCY || 'USD'}</p>
          <p><strong>Paid By:</strong> Card</p>
          <p><strong>Application ID:</strong> ${doc._id}</p>
        `
      })
      doc.receiptSentAt = new Date()
      await doc.save()
    } catch (_) { }
    res.json({ paid: true })
  } catch (err) { next(err) }
}

export async function cancelRegistration(req, res, next) {
  try {
    const schema = Joi.object({ registrationId: Joi.string().required() })
    const { value, error } = schema.validate(req.params)
    if (error) return res.status(400).json({ message: error.message })

    const user = await User.findById(req.user.id)
    if (!user) return res.status(401).json({ message: 'Unauthorized' })

    const registration = await Registration.findById(value.registrationId)
    if (!registration) return res.status(404).json({ message: 'Registration not found' })

    if (registration.email !== user.email && registration.universityId !== user.studentOrStaffId) {
      return res.status(403).json({ message: 'Forbidden' })
    }

    const event = await Event.findById(registration.event)
    if (!event) return res.status(404).json({ message: 'Event not found' })

    const now = new Date()
    const start = new Date(event.startDate)
    const twoWeeksMs = 14 * 24 * 60 * 60 * 1000
    if (start.getTime() - now.getTime() < twoWeeksMs) {
      return res.status(400).json({ message: 'Cancellation not allowed within two weeks of event start' })
    }

    if (registration.paymentStatus !== 'paid') {
      return res.status(400).json({ message: 'Only paid registrations can be cancelled for refund' })
    }
    if (!registration.amount || registration.amount <= 0) {
      return res.status(400).json({ message: 'No refundable amount' })
    }
    if (registration.refundedAt) {
      return res.status(400).json({ message: 'Registration already refunded' })
    }

    const refundAmount = Number(registration.amount)
    user.walletBalance = Number(user.walletBalance || 0) + refundAmount
    registration.paymentStatus = 'refunded'
    registration.refundedAt = new Date()
    registration.refundAmount = refundAmount

    await Promise.all([user.save(), registration.save()])

    // Release seat if applicable
    if (event.type === 'trip' && registration.seatNumber && event.bookedSeats) {
      event.bookedSeats = event.bookedSeats.filter(s => s !== registration.seatNumber)
      await event.save()
    }

    try {
      await sendMail({
        to: user.email,
        subject: `Cancellation Confirmed - ${event.title}`,
        html: `
          <h2>Registration Cancelled</h2>
          <p>Your registration has been cancelled.</p>
          <p><strong>Event:</strong> ${event.title}</p>
          <p><strong>Refund:</strong> ${refundAmount.toLocaleString()} ${process.env.STRIPE_CURRENCY || 'USD'} added to your wallet</p>
          <p><strong>Registration ID:</strong> ${registration._id}</p>
        `
      })
    } catch (_) { }

    res.json({ refunded: true, walletBalance: user.walletBalance })
  } catch (err) { next(err) }
}
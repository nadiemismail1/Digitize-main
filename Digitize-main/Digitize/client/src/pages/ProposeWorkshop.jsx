import { useState, useEffect } from 'react'
import { api } from '../api.js'
import BackButton from '../components/BackButton.jsx'
import { useNavigate } from 'react-router-dom'

export default function ProposeWorkshop() {
    const navigate = useNavigate()
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        startDate: '',
        endDate: '',
        suggestedProctorId: ''
    })
    const [file, setFile] = useState(null)
    const [professors, setProfessors] = useState([])
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        api.get('/workshops/professors')
            .then(res => setProfessors(res.data))
            .catch(err => console.error('Failed to load professors', err))
    }, [])

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    const handleFileChange = (e) => {
        setFile(e.target.files[0])
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!file) return alert('Please upload a certificate')
        if (!formData.suggestedProctorId) return alert('Please suggest a proctor')

        const data = new FormData()
        data.append('title', formData.title)
        data.append('description', formData.description)
        data.append('startDate', formData.startDate)
        data.append('endDate', formData.endDate)
        data.append('suggestedProctorId', formData.suggestedProctorId)
        data.append('certificate', file)

        try {
            setLoading(true)
            await api.post('/workshops/propose', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })
            alert('Workshop proposed successfully! Waiting for admin approval.')
            navigate('/dashboard/student')
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to propose workshop')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="max-w-2xl mx-auto p-6">
            <BackButton className="mb-4" />
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Propose a Skill Swap Workshop</h1>
            <p className="text-gray-600 mb-8">Share your skills with other students! Propose a workshop, upload your certification, and we'll review it.</p>

            <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Workshop Title</label>
                    <input
                        type="text"
                        name="title"
                        required
                        value={formData.title}
                        onChange={handleChange}
                        className="w-full border rounded-lg px-3 py-2"
                        placeholder="e.g. Intro to Photoshop"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea
                        name="description"
                        required
                        value={formData.description}
                        onChange={handleChange}
                        rows="4"
                        className="w-full border rounded-lg px-3 py-2"
                        placeholder="What will students learn?"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Proposed Start Date</label>
                        <input
                            type="datetime-local"
                            name="startDate"
                            required
                            value={formData.startDate}
                            onChange={handleChange}
                            className="w-full border rounded-lg px-3 py-2"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Proposed End Date</label>
                        <input
                            type="datetime-local"
                            name="endDate"
                            required
                            value={formData.endDate}
                            onChange={handleChange}
                            className="w-full border rounded-lg px-3 py-2"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Suggest a Proctor (Professor)</label>
                    <select
                        name="suggestedProctorId"
                        required
                        value={formData.suggestedProctorId}
                        onChange={handleChange}
                        className="w-full border rounded-lg px-3 py-2"
                    >
                        <option value="">Select a Professor</option>
                        {professors.map(p => (
                            <option key={p._id} value={p._id}>{p.name}</option>
                        ))}
                    </select>
                    <p className="text-xs text-gray-500 mt-1">A professor must oversee the workshop.</p>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Upload Certificate / Proof of Skill</label>
                    <input
                        type="file"
                        required
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={handleFileChange}
                        className="w-full border rounded-lg px-3 py-2 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                    <p className="text-xs text-gray-500 mt-1">Upload a PDF or Image proving your expertise in this topic.</p>
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-[#0b1224] text-white py-3 rounded-lg font-semibold hover:bg-[#151b30] disabled:opacity-70"
                >
                    {loading ? 'Submitting...' : 'Submit Proposal'}
                </button>
            </form>
        </div>
    )
}

import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import DonorForm from '../../components/DonorForm.jsx'
import PageState from '../../components/PageState.jsx'
import { donorService } from '../../services/donorService.js'

function EditDonor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [donor, setDonor] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    donorService.getById(id)
      .then((result) => {
        if (active) setDonor(result)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id])

  async function updateDonor(values) {
    await donorService.update(id, values)
    navigate('/donors', { state: { notice: 'Donor details updated.' } })
  }

  return (
    <PageState error={error} loading={loading}>
      <div className="page-heading">
        <div>
          <span className="eyebrow">DONOR DIRECTORY</span>
          <h2>Edit donor</h2>
          <p>Update {donor?.name}’s contact and donation details.</p>
        </div>
        <Link className="button button-secondary" to="/donors">Back to donors</Link>
      </div>
      {donor && (
        <DonorForm
          initialValues={{
            name: donor.name,
            age: donor.age,
            gender: donor.gender,
            phone: donor.phone,
            bloodGroup: donor.bloodGroup,
            address: donor.address || '',
          }}
          onSubmit={updateDonor}
          submitLabel="Save changes"
        />
      )}
    </PageState>
  )
}

export default EditDonor

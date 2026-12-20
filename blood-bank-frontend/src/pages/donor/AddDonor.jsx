import { useNavigate } from 'react-router-dom'
import DonorForm from '../../components/DonorForm.jsx'
import { donorService } from '../../services/donorService.js'

function AddDonor() {
  const navigate = useNavigate()

  async function addDonor(donor) {
    await donorService.create(donor)
    navigate('/donors', { state: { notice: 'Donor added successfully.' } })
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">DONOR DIRECTORY</span>
          <h2>Add a donor</h2>
          <p>Capture the details your team needs to coordinate a donation.</p>
        </div>
      </div>
      <DonorForm onSubmit={addDonor} submitLabel="Save donor" />
    </>
  )
}

export default AddDonor

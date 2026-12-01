import { addDoctorLeave, getDoctorLeaves, removeDoctorLeave } from '../../../api'
import Button from '../../../components/Button'
import Modal from '../../../components/Modal'
import LeaveDaysManager from '../../../components/schedule/LeaveDaysManager'

/** Admin: manage any doctor's leave days. */
export default function LeavesModal({ doctor, onClose }) {
  const api = {
    load: () => getDoctorLeaves(doctor.id),
    add: (payload) => addDoctorLeave(doctor.id, payload),
    remove: (leaveId) => removeDoctorLeave(doctor.id, leaveId),
  }

  return (
    <Modal open onClose={onClose} title={`Leave days: ${doctor.fullName}`} footer={<Button variant="secondary" onClick={onClose}>Close</Button>}>
      <LeaveDaysManager api={api} resourceKey={doctor.id} />
    </Modal>
  )
}

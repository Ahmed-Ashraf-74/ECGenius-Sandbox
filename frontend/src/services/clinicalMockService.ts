export {
  AVAILABLE_DOCTORS,
  type ClinicalNotificationDto,
  type ConsultationDoctorDto,
} from "../mock/data/clinicalSeedData";
import { patientsDomainService } from "./domains/patients.service";
import { examinationsDomainService } from "./domains/examinations.service";
import { consultationsDomainService } from "./domains/consultations.service";
import { notificationsDomainService } from "./domains/notifications.service";

export const clinicalService = {
  ...patientsDomainService,
  ...examinationsDomainService,
  ...consultationsDomainService,
  ...notificationsDomainService,
};

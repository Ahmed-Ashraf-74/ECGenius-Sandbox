import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  patientFormSchema,
  type PatientFormValues,
} from "../schemas/patient.schema";
import { useCreatePatient, useUpdatePatient } from "./usePatients";
import { COUNTRIES_AND_GOVERNORATES } from "../data/locations";
import type { PatientDto } from "../types/ecg.types";

const EMPTY_PATIENT_FORM: PatientFormValues = {
  fullName: "",
  email: "",
  phoneNumber: "+20 ",
  dateOfBirth: "",
  gender: "Male",
  bloodType: "",
  address: "",
  profileStatus: "Active",
};

interface UsePatientFormParams {
  isOpen: boolean;
  editingPatient?: PatientDto | null;
  onClose: () => void;
  onSuccessMessage?: (msg: string) => void;
  onPatientSaved?: (patient: PatientDto) => void;
}

export function usePatientForm({
  isOpen,
  editingPatient,
  onClose,
  onSuccessMessage,
  onPatientSaved,
}: UsePatientFormParams) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState<PatientFormValues>(EMPTY_PATIENT_FORM);
  const [country, setCountry] = useState<string>("Egypt");
  const [governorate, setGovernorate] = useState<string>("Cairo");
  const [streetDetail, setStreetDetail] = useState<string>("");

  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof PatientFormValues, string>>
  >({});
  const [serverError, setServerError] = useState<string | null>(null);

  const selectedCountryObj =
    COUNTRIES_AND_GOVERNORATES.find((c) => c.name === country) ||
    COUNTRIES_AND_GOVERNORATES[0];

  const syncKey = isOpen ? (editingPatient?.patientId ?? "__new__") : "__closed__";
  const [lastSyncKey, setLastSyncKey] = useState<string>("__closed__");

  if (syncKey !== lastSyncKey) {
    setLastSyncKey(syncKey);
    if (isOpen) {
      setFieldErrors({});
      setServerError(null);
      if (editingPatient) {
        const parts = (editingPatient.address || "")
          .split(",")
          .map((s) => s.trim());
        const matchedCountry = COUNTRIES_AND_GOVERNORATES.find(
          (c) => c.name.toLowerCase() === (parts[0] || "").toLowerCase(),
        );
        if (matchedCountry) {
          setCountry(matchedCountry.name);
          setGovernorate(parts[1] || matchedCountry.governorates[0]);
          setStreetDetail(parts.slice(2).join(", "));
        } else {
          setCountry("Egypt");
          setGovernorate("Cairo");
          setStreetDetail(editingPatient.address || "");
        }

        setFormData({
          fullName: editingPatient.fullName,
          email: editingPatient.email,
          phoneNumber: editingPatient.phoneNumber ?? "",
          dateOfBirth: editingPatient.dateOfBirth ?? "",
          gender: editingPatient.gender,
          bloodType:
            (editingPatient.bloodType as PatientFormValues["bloodType"]) || "",
          address: editingPatient.address || "",
          profileStatus: editingPatient.profileStatus,
        });
      } else {
        setCountry("Egypt");
        setGovernorate("Cairo");
        setStreetDetail("");
        setFormData(EMPTY_PATIENT_FORM);
      }
    }
  }

  const createPatientMutation = useCreatePatient();
  const updatePatientMutation = useUpdatePatient();
  const isSubmitting =
    createPatientMutation.isPending || updatePatientMutation.isPending;

  const submitPatient = (values: PatientFormValues) => {
    const callbacks = {
      onSuccess: (saved: PatientDto) => {
        queryClient.invalidateQueries({ queryKey: ["notifications"] });
        onPatientSaved?.(saved);
        onSuccessMessage?.(
          editingPatient
            ? `Updated patient profile for ${saved.fullName}.`
            : `Registered new patient: ${saved.fullName} (${saved.patientId}).`,
        );
        onClose();
      },
      onError: (err: Error) => {
        setServerError(err.message || "Failed to save patient record.");
      },
    };

    if (editingPatient) {
      updatePatientMutation.mutate(
        { patientId: editingPatient.patientId, values },
        callbacks,
      );
    } else {
      createPatientMutation.mutate(values, callbacks);
    }
  };

  const handleCountryChange = (nextCountryName: string) => {
    setCountry(nextCountryName);
    const nextObj =
      COUNTRIES_AND_GOVERNORATES.find((c) => c.name === nextCountryName) ||
      COUNTRIES_AND_GOVERNORATES[0];
    setGovernorate(nextObj.governorates[0] || "");
    if (!editingPatient) {
      setFormData((prev) => ({
        ...prev,
        phoneNumber: `${nextObj.dialCode} `,
      }));
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFieldErrors({});
    setServerError(null);

    const composedAddress = [country, governorate, streetDetail.trim()]
      .filter(Boolean)
      .join(", ");

    const candidate: PatientFormValues = {
      ...formData,
      address: composedAddress,
    };

    const parsed = patientFormSchema.safeParse(candidate);
    if (!parsed.success) {
      const errors: Partial<Record<keyof PatientFormValues, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof PatientFormValues;
        if (key && !errors[key]) {
          errors[key] = issue.message;
        }
      }
      setFieldErrors(errors);
      return;
    }

    submitPatient(parsed.data);
  };

  return {
    formData,
    setFormData,
    country,
    governorate,
    setGovernorate,
    streetDetail,
    setStreetDetail,
    selectedCountryObj,
    fieldErrors,
    serverError,
    isSubmitting,
    handleCountryChange,
    handleSubmit,
  };
}

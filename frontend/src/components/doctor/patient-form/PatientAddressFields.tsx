import FormField from "../../common/FormField";
import {
  COUNTRIES_AND_GOVERNORATES,
  type CountryLocation,
} from "../../../data/locations";

interface PatientAddressFieldsProps {
  country: string;
  governorate: string;
  streetDetail: string;
  selectedCountryObj: CountryLocation;
  onCountryChange: (countryName: string) => void;
  onGovernorateChange: (gov: string) => void;
  onStreetDetailChange: (street: string) => void;
}

export default function PatientAddressFields({
  country,
  governorate,
  streetDetail,
  selectedCountryObj,
  onCountryChange,
  onGovernorateChange,
  onStreetDetailChange,
}: PatientAddressFieldsProps) {
  return (
    <>
      <FormField label="Country *">
        <select
          value={country}
          onChange={(e) => onCountryChange(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 text-sm text-slate-800"
        >
          {COUNTRIES_AND_GOVERNORATES.map((c) => (
            <option key={c.code} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      </FormField>

      <FormField label="Governorate / State *">
        <select
          value={governorate}
          onChange={(e) => onGovernorateChange(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 text-sm text-slate-800"
        >
          {selectedCountryObj.governorates.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </FormField>

      <FormField label="Detailed Street / District Address" className="sm:col-span-2">
        <input
          type="text"
          value={streetDetail}
          onChange={(e) => onStreetDetailChange(e.target.value)}
          placeholder="Building, Street Name, District / Neighborhood..."
          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100/80 text-sm text-slate-800 focus:outline-none focus:bg-white focus:border focus:border-[var(--color-brand-blue)]"
        />
      </FormField>
    </>
  );
}

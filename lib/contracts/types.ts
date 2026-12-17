// Historic categories remain searchable. Import accepts only the three analyzer inputs.
export const importTypes = ["supplier", "cgv", "other"] as const;
export type ContractType = (typeof importTypes)[number];
export const repositoryTypes = [
  "prestation", "licence", "nda", "bail", "partenariat", "emploi", "achat", ...importTypes,
] as const;

export function isImportType(value: unknown): value is ContractType {
  return importTypes.some(type => type === value);
}

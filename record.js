// Assemble the final record from row info + API payloads + DOM data.

function buildRecord(rowInfo, api, dom, config) {
  const rec = {
    context: config.context, beid: rowInfo.maticniBroj,
    imeAdrese: rowInfo.name || 'N/A',
    preduzetnikIme: dom['Назив'] || 'N/A',
    pib: 'N/A', maticniBroj: rowInfo.maticniBroj,
    legalForm: rowInfo.form || 'N/A', status: rowInfo.status || 'N/A',
    registrationDate: dom['Датум оснивања/уписа у регистар'] || 'N/A',
    deletionDate: dom['Датум брисања из регистра'] || null,
    sifraDelatnosti: null, opisDelatnosti: null, tekuciRacun: null,
    phone: null, phone2: null, email: null, website: null,
    scrapedAt: new Date(),
    searchSource: 'apr-v19',
  };
  const d = api.detail && api.detail.data && api.detail.data.result;
  if (d) {
    if (d.BusinessEntityRegisteredName) rec.imeAdrese = d.BusinessEntityRegisteredName;
    if (d.EnterpreneurTitle) rec.preduzetnikIme = d.EnterpreneurTitle;
    if (d.BusinessEntityRegistryCode) rec.pib = d.BusinessEntityRegistryCode;
    if (d.LegalForm) rec.legalForm = d.LegalForm;
    if (d.BusinessEntityRegistrationDate) rec.registrationDate = d.BusinessEntityRegistrationDate;
    if (d.BusinessEntityDeletionDate) rec.deletionDate = d.BusinessEntityDeletionDate;
  }
  const pd = api.pp && api.pp.data && api.pp.data.result;
  if (pd) {
    if (pd.BusinessActivityCode) rec.sifraDelatnosti = pd.BusinessActivityCode;
    if (pd.BusinessActivityDescription) rec.opisDelatnosti = pd.BusinessActivityDescription;
    if (pd.BusinessEntityTaxNumber) rec.pib = pd.BusinessEntityTaxNumber;
    if (pd.BankAccountNumbers && Array.isArray(pd.BankAccountNumbers)) rec.tekuciRacun = pd.BankAccountNumbers.join('; ');
  }
  const kd = api.kp && api.kp.data && api.kp.data.result;
  if (kd) {
    if (kd.ContactDataTelephoneNumber1) rec.phone = kd.ContactDataTelephoneNumber1;
    if (kd.ContactDataTelephoneNumber2) rec.phone2 = kd.ContactDataTelephoneNumber2;
    if (kd.ContactDataWebAddress) rec.website = kd.ContactDataWebAddress;
  }
  const ad = api.pa && api.pa.data && api.pa.data.result;
  if (ad) {
    if (ad.BusinessEntityDeliveryEmailAddress) rec.email = ad.BusinessEntityDeliveryEmailAddress;
  }
  return rec;
}

module.exports = { buildRecord };

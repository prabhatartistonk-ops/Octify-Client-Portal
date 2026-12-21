// KYB helpers (PR-451, PR-452): results per area, open items and the ownership chain.

const RANK = { Failed: 0, "More Information Needed": 1, Passed: 2 };
const worst = (results) =>
  results.length ? results.reduce((low, result) => (RANK[result] < RANK[low] ? result : low), "Passed") : "Passed";

export const partyOf = (item, id) => item.parties.find((party) => party.id === id);

export function areaResults(item) {
  const ownershipParties = item.parties.filter((party) => !party.subject);
  return [
    { area: "Registration", result: worst(item.registration.map((row) => row.result)) },
    { area: "Documents", result: worst(item.documents.map((doc) => doc.result)) },
    {
      area: "Ownership",
      result: worst([
        ...ownershipParties.map((party) => party.evidence ?? "Passed"),
        ...ownershipParties.filter((party) => party.flag).map(() => "More Information Needed"),
      ]),
    },
    ...item.representatives.map((rep) => ({
      area: partyOf(item, rep.party)?.name,
      detail: rep.role,
      result: worst([rep.identity, rep.authority]),
    })),
  ];
}

// Everything that must be complete before the business can be approved.
export function openItems(item) {
  const items = [];
  item.registration
    .filter((row) => row.result !== "Passed")
    .forEach((row) => items.push({ area: "Registration", text: `${row.label}: ${row.result.toLowerCase()}` }));
  item.documents
    .filter((doc) => doc.result !== "Passed")
    .forEach((doc) => items.push({ area: "Documents", text: `${doc.name} (${doc.about})` }));
  item.parties
    .filter((party) => party.flag || (party.evidence && party.evidence !== "Passed"))
    .forEach((party) => items.push({ area: "Ownership", text: `${party.name}: ${party.flag ?? party.evidence}` }));
  item.representatives.forEach((rep) => {
    const name = partyOf(item, rep.party)?.name;
    if (rep.identity !== "Passed") items.push({ area: "Representatives", text: `${name}: identity check` });
    if (rep.authority !== "Passed") items.push({ area: "Representatives", text: `${name}: authority check` });
  });
  item.discrepancies
    .filter((discrepancy) => !discrepancy.resolved)
    .forEach((discrepancy) => items.push({ area: "Discrepancies", text: discrepancy.issue }));
  return items;
}

/*
  Ownership chain from the business under review up to the people who own or control it.
  A company already on the path is marked circular instead of being followed again.
*/
export function ownershipTree(item, partyId = item.parties.find((party) => party.subject).id, path = []) {
  const owners = item.links
    .filter((link) => link.to === partyId && link.type !== "signs")
    .map((link) => {
      const circular = path.includes(link.from) || link.from === partyId;
      return {
        link,
        party: partyOf(item, link.from),
        circular,
        children: circular ? [] : ownershipTree(item, link.from, [...path, partyId]),
      };
    });
  return owners;
}

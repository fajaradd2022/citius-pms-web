import TD04BoardKanban, { type TD04Props } from "./TD04BoardKanban";

/**
 * T-D05 · Detail Kartu (modal di atas Board)
 * Sumber: design-mockup-dssp.pen › 02 Desktop Tim - board T-D04 dengan modal kartu terbuka.
 * Data: `getBoard` + `getCardDetail` + `cardExtras`; komponen board & modal dipakai bersama T-D04 (`/t-d04?card=<id>`).
 */
export default function TD05DetailKartuModalDiAtasBoard(props: TD04Props) {
  return <TD04BoardKanban {...props} />;
}

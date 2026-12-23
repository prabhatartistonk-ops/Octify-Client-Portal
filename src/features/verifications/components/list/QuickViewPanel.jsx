import { m } from "motion/react";
import { fade, panelRight } from "../../../../lib/motion";
import { QuickView } from "../QuickView";

// The quick view beside the list on large screens, over it on small ones. Enter only: on large screens the
// panel shares the row with the table, so it leaves at once.
export function QuickViewPanel({ record, index, total, access, onMove, onClose }) {
  return (
    <m.div
      {...fade}
      exit={undefined}
      className="fixed inset-0 z-40 flex bg-overlay lg:static lg:z-auto lg:min-h-0 lg:flex-1 lg:bg-transparent"
    >
      <m.div {...panelRight} exit={undefined} className="ml-auto h-full w-full max-w-xl lg:max-w-none">
        <QuickView
          key={record.id}
          record={record}
          index={index}
          total={total}
          access={access}
          onMove={onMove}
          onClose={onClose}
        />
      </m.div>
    </m.div>
  );
}

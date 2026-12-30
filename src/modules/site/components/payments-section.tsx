"use client";

import { Info } from "lucide-react";
import { useT } from "@/i18n";
import { formatDate, formatNumber } from "@/lib/format";
import { MovingNumber } from "./moving-number";

const TOTAL = 220000;
const DEPOSIT = 100000;
const day = (date: string) => formatDate(date, { day: "numeric", month: "short" });

export function PaymentsSection() {
  const t = useT();
  return (
    <section className="band gray" id="paiements">
      <div className="wrap ledger">
        <div data-reveal>
          <h2>{t("site.payments.title")}</h2>
          <p className="lead">{t("site.payments.lead")}</p>
          <p className="never">
            <Info aria-hidden size={22} />
            {t("site.payments.never")}
          </p>
        </div>
        <div className="panel" data-reveal>
          <table>
            <caption>{t("site.payments.example")}</caption>
            <thead>
              <tr>
                <th scope="col" className="date">
                  {t("site.payments.date")}
                </th>
                <th scope="col">{t("site.payments.movement")}</th>
                <th scope="col" className="amount">
                  {t("site.payments.amount")}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="date">{day("2027-01-05")}</td>
                <td>{t("site.payments.total")}</td>
                <td className="amount">{formatNumber(TOTAL)} FCFA</td>
              </tr>
              <tr>
                <td className="date">{day("2027-01-08")}</td>
                <td>
                  {t("site.payments.deposit")}
                  <small>{t("site.payments.by")}</small>
                </td>
                <td className="amount">− {formatNumber(DEPOSIT)} FCFA</td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <td className="date" />
                <th scope="row">{t("site.payments.due")}</th>
                <td className="amount">
                  <MovingNumber value={TOTAL - DEPOSIT} from={TOTAL} /> FCFA
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </section>
  );
}

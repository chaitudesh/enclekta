import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

type InvoicePdfItem = { description: string; quantity: number; rate: number; amount: number };

export type InvoicePdfDocumentData = {
  invoiceNo: string; createdAt: Date; dueDate: Date; subtotal: number; tax: number;
  discount: number; grandTotal: number; advanceAmount: number; status: string;
  client: { companyName: string; name: string; email: string; address: string | null };
  items: InvoicePdfItem[];
};

const enclectaAddress = "KOHINOOR SAPPHIRE, Ram Nagar, Tathawade, Pune, Pimpri-Chinchwad, Maharashtra 411033";

const styles = StyleSheet.create({
  page: { paddingTop: 48, paddingHorizontal: 52, paddingBottom: 46, color: "#1d2939", fontFamily: "Helvetica", fontSize: 9.5 },
  eyebrow: { color: "#c2410c", fontFamily: "Helvetica-Bold", fontSize: 8, letterSpacing: 2.4, marginBottom: 6 },
  businessAddress: { color: "#7c2d12", fontSize: 8.5, lineHeight: 1.4, marginBottom: 13 },
  titleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", borderBottomWidth: 2, borderBottomColor: "#f97316", paddingBottom: 18 },
  title: { color: "#ea580c", fontFamily: "Helvetica-Bold", fontSize: 31, letterSpacing: 4 },
  subtitle: { color: "#9a3412", fontSize: 10.5, marginTop: 7 },
  invoiceMeta: { alignItems: "flex-end", paddingTop: 3 },
  metaLabel: { color: "#c2410c", fontFamily: "Helvetica-Bold", fontSize: 7.5, letterSpacing: 1.2 },
  metaValue: { color: "#431407", fontFamily: "Helvetica-Bold", fontSize: 10, marginTop: 4 },
  metaGap: { marginTop: 11 },
  opening: { color: "#7c2d12", fontSize: 10.5, lineHeight: 1.5, marginTop: 22, marginBottom: 23 },
  infoRow: { flexDirection: "row", borderTopWidth: 1, borderTopColor: "#fed7aa", borderBottomWidth: 1, borderBottomColor: "#fed7aa", paddingVertical: 15, marginBottom: 26 },
  billTo: { width: "62%" }, dates: { width: "38%", paddingLeft: 20, borderLeftWidth: 1, borderLeftColor: "#fed7aa" },
  sectionTitle: { color: "#c2410c", fontFamily: "Helvetica-Bold", fontSize: 8, letterSpacing: 1.8, marginBottom: 8 },
  companyName: { color: "#431407", fontFamily: "Helvetica-Bold", fontSize: 12, marginBottom: 3 }, text: { color: "#7c2d12", lineHeight: 1.45 },
  dateLine: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 }, dateLabel: { color: "#9a3412" }, dateValue: { color: "#431407", fontFamily: "Helvetica-Bold" },
  tableHeader: { flexDirection: "row", backgroundColor: "#f97316", borderTopWidth: 1, borderTopColor: "#ea580c", borderBottomWidth: 1, borderBottomColor: "#ea580c", color: "#ffffff", fontFamily: "Helvetica-Bold", fontSize: 7.5, letterSpacing: 1, paddingVertical: 8, paddingHorizontal: 8 },
  tableRow: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: "#fed7aa", paddingVertical: 11, paddingHorizontal: 8 },
  description: { width: "52%" }, quantity: { width: "12%", textAlign: "center" }, rate: { width: "18%", textAlign: "right" }, amount: { width: "18%", textAlign: "right", fontFamily: "Helvetica-Bold" },
  summary: { width: "43%", marginLeft: "auto", marginTop: 18 }, summaryRow: { flexDirection: "row", justifyContent: "space-between", color: "#7c2d12", paddingVertical: 4 },
  totalRow: { flexDirection: "row", justifyContent: "space-between", borderTopWidth: 2, borderTopColor: "#f97316", color: "#c2410c", fontFamily: "Helvetica-Bold", fontSize: 13, marginTop: 5, paddingTop: 9 },
  balanceRow: { flexDirection: "row", justifyContent: "space-between", borderTopWidth: 1, borderTopColor: "#fed7aa", color: "#431407", fontFamily: "Helvetica-Bold", marginTop: 5, paddingTop: 8 },
  status: { borderTopWidth: 1, borderTopColor: "#fed7aa", marginTop: 27, paddingTop: 13 }, statusHeading: { color: "#c2410c", fontFamily: "Helvetica-Bold", fontSize: 8, letterSpacing: 1.3 }, statusText: { color: "#7c2d12", marginTop: 5 },
  footer: { bottom: 24, color: "#c2410c", fontSize: 8, left: 52, position: "absolute", right: 52, textAlign: "center" },
});

const formatAmount = (amount: number) => `Rs. ${amount.toFixed(2)}`;
const formatDate = (date: Date) => new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(date);
function statusMessage(status: string) {
  if (status === "PAID") return "Payment received in full. Thank you for your business.";
  if (status === "OVERDUE") return "Payment is overdue. Please arrange payment at the earliest.";
  if (status === "CANCELLED") return "This invoice has been cancelled.";
  return "Thank you for your business.";
}

export default function InvoicePdfDocument({ invoice }: { invoice: InvoicePdfDocumentData }) {
  const balance = Math.max(0, invoice.grandTotal - invoice.advanceAmount);
  return (
    <Document title={`Invoice ${invoice.invoiceNo}`} author="Enclecta Ventures LLP" subject={`Invoice for ${invoice.client.companyName}`} creator="Enclecta Ventures LLP" language="en-IN">
      <Page size="A4" style={styles.page}>
        <Text style={styles.eyebrow}>ENCLECTA VENTURES LLP</Text>
        <Text style={styles.businessAddress}>{enclectaAddress}</Text>
        <View style={styles.titleRow}>
          <View><Text style={styles.title}>INVOICE</Text><Text style={styles.subtitle}>Website & Online Store Development</Text></View>
          <View style={styles.invoiceMeta}><Text style={styles.metaLabel}>INVOICE NO.</Text><Text style={styles.metaValue}>{invoice.invoiceNo}</Text><Text style={[styles.metaLabel, styles.metaGap]}>DATE</Text><Text style={styles.metaValue}>{formatDate(invoice.createdAt)}</Text></View>
        </View>
        <Text style={styles.opening}>Thank you for choosing Enclecta Ventures LLP. Below is a summary of the services included in this invoice.</Text>
        <View style={styles.infoRow}>
          <View style={styles.billTo}><Text style={styles.sectionTitle}>BILLED TO</Text><Text style={styles.companyName}>{invoice.client.companyName}</Text><Text style={styles.text}>{invoice.client.name}</Text><Text style={styles.text}>{invoice.client.email}</Text></View>
          <View style={styles.dates}><Text style={styles.sectionTitle}>INVOICE DETAILS</Text><View style={styles.dateLine}><Text style={styles.dateLabel}>Issue date</Text><Text style={styles.dateValue}>{formatDate(invoice.createdAt)}</Text></View><View style={styles.dateLine}><Text style={styles.dateLabel}>Due date</Text><Text style={styles.dateValue}>{formatDate(invoice.dueDate)}</Text></View></View>
        </View>
        <Text style={styles.sectionTitle}>SERVICES</Text>
        <View>
          <View style={styles.tableHeader} fixed><Text style={styles.description}>DESCRIPTION</Text><Text style={styles.quantity}>QTY</Text><Text style={styles.rate}>RATE</Text><Text style={styles.amount}>AMOUNT</Text></View>
          {invoice.items.map((item, index) => <View key={`${item.description}-${index}`} style={styles.tableRow} wrap={false}><Text style={styles.description}>{item.description}</Text><Text style={styles.quantity}>{item.quantity}</Text><Text style={styles.rate}>{formatAmount(item.rate)}</Text><Text style={styles.amount}>{formatAmount(item.amount)}</Text></View>)}
        </View>
        <View style={styles.summary} wrap={false}>
          <View style={styles.summaryRow}><Text>Subtotal</Text><Text>{formatAmount(invoice.subtotal)}</Text></View>
          {invoice.tax > 0 ? <View style={styles.summaryRow}><Text>Tax</Text><Text>{formatAmount(invoice.tax)}</Text></View> : null}
          {invoice.discount > 0 ? <View style={styles.summaryRow}><Text>Discount</Text><Text>- {formatAmount(invoice.discount)}</Text></View> : null}
          <View style={styles.totalRow}><Text>Total project cost</Text><Text>{formatAmount(invoice.grandTotal)}</Text></View>
          {invoice.advanceAmount > 0 ? <><View style={styles.summaryRow}><Text>Advance paid</Text><Text>{formatAmount(invoice.advanceAmount)}</Text></View><View style={styles.balanceRow}><Text>Balance due</Text><Text>{formatAmount(balance)}</Text></View></> : null}
        </View>
        <View style={styles.status} wrap={false}><Text style={styles.statusHeading}>STATUS: {invoice.status.replace(/_/g, " ")}</Text><Text style={styles.statusText}>{statusMessage(invoice.status)}</Text></View>
        <Text style={styles.footer} fixed render={({ pageNumber, totalPages }) => `Enclecta Ventures LLP  -  Pune  |  Page ${pageNumber} of ${totalPages}`} />
      </Page>
    </Document>
  );
}

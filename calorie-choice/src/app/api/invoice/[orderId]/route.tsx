import { NextRequest, NextResponse } from "next/server";
import { renderToStream } from "@react-pdf/renderer";
import React from "react";
import prisma from "@/lib/db";
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: { padding: 30, fontFamily: 'Helvetica' },
  header: { marginBottom: 20, textAlign: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 4 },
  subtitle: { fontSize: 12, color: '#666' },
  section: { margin: 10, padding: 10, borderBottom: '1 solid #EEE' },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  bold: { fontWeight: 'bold' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10, paddingTop: 10, borderTop: '1 solid #000' }
});

type OrderData = { queuePosition: number | null; createdAt: Date; customerName: string | null; customerPhone: string | null; totalAmount: { toString: () => string }; items: { id: string; quantity: number; branchProduct: { product: { name: string } }; priceAtOrder: { toString: () => string } }[] };
const InvoicePDF = ({ order }: { order: OrderData }) => (
  <Document>
    <Page size="A5" style={styles.page}>
      <View style={styles.header}>
        <Text style={styles.title}>Calorie Choice</Text>
        <Text style={styles.subtitle}>Healthy, Tasty, Trusted</Text>
      </View>
      
      <View style={styles.section}>
        <Text>Queue Pos: {order.queuePosition || 'N/A'}</Text>
        <Text>Date: {new Date(order.createdAt).toLocaleString()}</Text>
        <Text>Customer: {order.customerName || order.customerPhone || 'Walk-in'}</Text>
      </View>

      <View style={styles.section}>
        <View style={[styles.row, styles.bold]}>
          <Text>Item</Text>
          <Text>Amount</Text>
        </View>
        {order.items.map((item) => (
          <View style={styles.row} key={item.id}>
            <Text>{item.quantity}x {item.branchProduct.product.name}</Text>
            <Text>Rs. {item.priceAtOrder.toString()}</Text>
          </View>
        ))}
        <View style={styles.totalRow}>
          <Text style={styles.bold}>Total</Text>
          <Text style={styles.bold}>Rs. {order.totalAmount.toString()}</Text>
        </View>
      </View>

      <View style={{ marginTop: 30, textAlign: 'center' }}>
        <Text style={styles.subtitle}>Thank you for choosing healthy!</Text>
      </View>
    </Page>
  </Document>
);

export async function GET(req: NextRequest, { params }: { params: { orderId: string } }) {
  const order = await prisma.order.findUnique({
    where: { id: params.orderId },
    include: {
      items: { include: { branchProduct: { include: { product: true } } } }
    }
  });

  if (!order) {
    return new NextResponse("Order not found", { status: 404 });
  }

  const stream = await renderToStream(<InvoicePDF order={order} />);

  return new NextResponse(stream as unknown as ReadableStream, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="invoice-${order.queuePosition || order.id}.pdf"`,
    },
  });
}

import "./globals.css";
import { ExpenseProvider } from "../context/ExpenseContext";

export const metadata = {
  title: "SpendWise | Student Finance",
  description: "Track spending, set budgets, and build better money habits.",
};
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">
        <ExpenseProvider>{children}</ExpenseProvider>
      </body>
    </html>
  );
}

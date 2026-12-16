import "./globals.css";
import { ExpenseProvider } from "../context/ExpenseContext";
import { AuthProvider } from "../context/AuthContext";

export const metadata = {
  title: "SpendWise | Student Finance",
  description: "Track spending, set budgets, and build better money habits.",
};
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">
        <AuthProvider>
          <ExpenseProvider>{children}</ExpenseProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

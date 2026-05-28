import "./globals.css";

export const metadata = {
  title: "Softplix CRM",
  description: "Sales CRM for selling to coaching teachers",
  manifest: "/manifest.json",
};

export const viewport = {
  themeColor: "#3f5c2d",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}

import "./globals.css";

export const metadata = {
  title: "CareerOS — AI Career Intelligence Platform",
  description: "Upload your resume. See exactly where you stand. Know exactly what to learn. Match with the right jobs. Connect with the right mentors. Track your growth — all in one place.",
  keywords: "career, AI, resume analysis, job matching, mentorship, career growth, ATS score",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}

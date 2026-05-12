import './globals.css';

export const metadata = {
  title: 'Jelajah Nusantara - Bhinneka Tunggal Ika',
  description: 'Platform LMS Mini Gamified - Pendidikan Pancasila Kelas VII Semester 2',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}

import NotFoundClient from "@/components/website/NotFoundClient";

export const metadata = {
  title: "Page Not Found | Malani Impex",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return <NotFoundClient />;
}

import Image from "next/image";
import Link from "next/link";
import { AddIdeaButton } from "@/components/shared/AddIdeaButton";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="flex items-center gap-3">
          <Image
            src="/images/cscc_logo.jpg"
            alt="CSCC Logo"
            width={28}
            height={28}
            className="rounded-md object-cover"
          />
          <div>
            <p className="text-sm font-semibold text-primary">
              IdeaHub — CSCC
            </p>
            <p className="text-xs text-muted">
              Computer Science Community Club, University of Blida 1
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs text-muted">
          <Link href="/" className="hover:text-primary">
            Public Feed
          </Link>
          <AddIdeaButton
            label="Propose Idea"
            showIcon={false}
            className="hover:text-primary"
          />
          <Link href="/my-ideas" className="hover:text-primary">
            My Ideas
          </Link>
        </div>
      </div>
    </footer>
  );
}

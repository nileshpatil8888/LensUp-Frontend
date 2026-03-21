import { Helmet } from "react-helmet-async";

interface PageMetaProps {
  title?: string;
  description?: string;
}

const SITE_NAME = "Snapzera";
const DEFAULT_DESCRIPTION = "Find and book top photographers for weddings, portraits, fashion, and more across India.";

export default function PageMeta({ title, description }: PageMetaProps) {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : SITE_NAME;
  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description || DEFAULT_DESCRIPTION} />
    </Helmet>
  );
}

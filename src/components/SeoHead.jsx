import { useEffect } from 'react';
import { SCHOOL_CONFIG } from '../config/schoolConfig';
import { useCms } from '../context/CmsContext';

export default function SeoHead({ title, description, keywords }) {
  const { meta } = useCms();

  useEffect(() => {
    const siteTitle = meta?.site_title || SCHOOL_CONFIG.schoolName;
    document.title = title ? `${title} | ${siteTitle}` : siteTitle;

    const resolvedDescription =
      description ||
      meta?.meta_description ||
      `${SCHOOL_CONFIG.schoolName}, ${SCHOOL_CONFIG.defaultContact.address} — Official School Portal, Admissions, Notices, Faculty, and Student Services.`;
    const resolvedKeywords =
      keywords ||
      meta?.meta_keyword ||
      `${SCHOOL_CONFIG.schoolName}, Goalpara, Assam, School Admission, Admit Card, Marksheet`;

    updateMetaTag('description', resolvedDescription);
    updateMetaTag('keywords', resolvedKeywords);
  }, [title, description, keywords, meta]);

  return null;
}

function updateMetaTag(name, content) {
  if (!content) return;
  let tag = document.querySelector(`meta[name="${name}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute('name', name);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', String(content));
}

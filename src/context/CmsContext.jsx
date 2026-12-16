import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { SCHOOL_CONFIG } from '../config/schoolConfig';
import { loadLocalBundle } from '../services/cmsClient';

const CmsContext = createContext(null);

export function CmsProvider({ children }) {
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'not_synced' | 'error'
  const [bundle, setBundle] = useState(null);
  const [error, setError] = useState(null);

  const fetchBundle = useCallback(async (force = false) => {
    setStatus('loading');
    setError(null);
    try {
      const data = await loadLocalBundle(force);
      if (data && typeof data === 'object' && data.sections) {
        setBundle(data);
        setStatus('ready');
      } else {
        setBundle(null);
        setStatus('not_synced');
      }
    } catch (err) {
      setBundle(null);
      if (err?.code === 'NOT_SYNCED' || err?.status === 404) {
        setStatus('not_synced');
      } else {
        setStatus('not_synced');
        setError(err?.message || 'Local CMS bundle not available.');
      }
    }
  }, []);

  useEffect(() => {
    fetchBundle(false);
  }, [fetchBundle]);

  const sections = useMemo(() => (bundle && bundle.sections) || {}, [bundle]);
  const meta = useMemo(() => (bundle && bundle.meta) || {}, [bundle]);

  const contact = useMemo(() => {
    const synced = sections.contact || {};
    return {
      page_title: synced.page_title || 'Contact Us',
      box_title: synced.box_title || SCHOOL_CONFIG.schoolName,
      box_description:
        synced.box_description ||
        'Committed to academic excellence, character building, and holistic student growth in Goalpara.',
      box_image_url: synced.box_image_url || null,
      form_title: synced.form_title || 'Get in Touch',
      address: synced.address || SCHOOL_CONFIG.defaultContact.address,
      phone: synced.phone || SCHOOL_CONFIG.defaultContact.phone,
      email: synced.email || SCHOOL_CONFIG.defaultContact.email,
      submit_text: synced.submit_text || 'Send Message',
      map_iframe: synced.map_iframe || '',
      meta_keyword: synced.meta_keyword || '',
      meta_description: synced.meta_description || ''
    };
  }, [sections.contact]);

  const value = useMemo(
    () => ({
      status,
      isLoading: status === 'loading',
      isSynced: status === 'ready',
      bundle,
      meta,
      sections,
      contact,
      error,
      reload: () => fetchBundle(true)
    }),
    [status, bundle, meta, sections, contact, error, fetchBundle]
  );

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
}

export function useCms() {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error('useCms must be used inside CmsProvider');
  }
  return ctx;
}

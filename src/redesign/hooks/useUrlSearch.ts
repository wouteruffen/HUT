import { useEffect, useState } from 'react';
import { useLocation, useNavigationType, useSearchParams } from 'react-router-dom';

/**
 * Zoekterm voor vakgebieden, bewaard in de URL (`zoek`), zodat "Terug" je zoekopdracht behoudt.
 * Het veld houdt zijn eigen waarde bij: zo blijft typen direct, ook als de URL iets later volgt.
 */
export function useUrlSearch(): [string, (value: string) => void] {
  const [params, setParams] = useSearchParams();
  const { key } = useLocation();
  const navigationType = useNavigationType();
  const urlValue = params.get('zoek') ?? '';
  const [value, setValue] = useState(urlValue);

  // Alleen bij echte navigatie (link of terugknop) de URL overnemen; tijdens typen is het veld leidend.
  useEffect(() => {
    if (navigationType !== 'REPLACE') setValue(urlValue);
  }, [key]);

  const change = (next: string) => {
    setValue(next);
    const url = new URLSearchParams(window.location.search);
    if (next) url.set('zoek', next);
    else url.delete('zoek');
    setParams(url, { replace: true });
  };
  return [value, change];
}

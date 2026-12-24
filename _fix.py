import pathlib, re
root = pathlib.Path(r"D:\btlbrocrm-main (1)\btlbrocrm-main")
s = (root/"src/pages/MarketingTool.jsx").read_text(encoding="utf-8", errors="replace")
s = s.replace('''import L from "leaflet";
import "leaflet/dist/leaflet.css";''','''import L from "leaflet";
import "leaflet/dist/leaflet.css";

import MarketingDiscoveryMotion from "../components/marketingMotion/MarketingDiscoveryMotion.jsx";''', 1)
s = s.replace("  ArrowLeft,", "  ArrowLeft,\n  ArrowRight,", 1)
s = s.replace("const [radius, setRadius] = useState(() => loadSession('mt_radius', 10));","const [radius, setRadius] = useState(() => loadSession('mt_radius', 5));", 1)
s = s.replace("  const [viewMode, setViewMode] = useState('both');","""  const [viewMode, setViewMode] = useState('both');
  const [showAllStats, setShowAllStats] = useState(false);
  const [locationError, setLocationError] = useState('');""", 1)
s = s.replace("fetch(`/api/places/nearby-lat=${lat}&lng=${lng}&radius=${radius * 1000}&types=${NEARBY_TYPES.join(',')}`);","fetch(`/api/places/nearby?lat=${lat}&lng=${lng}&radius=${radius * 1000}&types=${NEARBY_TYPES.join(',')}`);", 1)
s=s.replace("""  async function handleSearch(value) {
    const loc = value || query;
    if (!loc.trim()) return;
    setQuery(loc.trim());
    setLocation(loc.trim());
    setSearched(true);
    setShowSuggestions(false);
    typingRef.current = false;
    // Clear old selections when doing a new search
    setPoiPromotions({});
    clearCenterSelection();
    sessionStorage.removeItem('btl_checkout_data');
    const c = await geocode(loc.trim());
    if (c) {
      setCoords(c);
      loadNearby(c.lat, c.lng);
      try {
        await fetch('/api/places/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: loc.trim(),
            lat: c.lat,
            lng: c.lng,
            type: 'your_location',
            source: 'from google',
          }),
        });
      } catch (e) {
        // ignore tracking errors
      }
    }
  }""","""  async function handleSearch(value) {
    const loc = value || query;
    if (!loc.trim()) return;
    setQuery(loc.trim());
    setLocation(loc.trim());
    setSearched(true);
    setShowSuggestions(false);
    setLocationError('');
    typingRef.current = false;
    // Clear old selections when doing a new search
    setPoiPromotions({});
    clearCenterSelection();
    sessionStorage.removeItem('btl_checkout_data');
    const c = await geocode(loc.trim());
    if (c) {
      setCoords(c);
      loadNearby(c.lat, c.lng);
      try {
        await fetch('/api/places/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: loc.trim(),
            lat: c.lat,
            lng: c.lng,
            type: 'your_location',
            source: 'from google',
          }),
        });
      } catch (e) {
        // ignore tracking errors
      }
    } else {
      setCoords(null);
      setPois([]);
      setNearbyPlaces([]);
      setLocationError('Could not resolve this location. Please try another address, area, or PIN code.');
    }
  }""",1)
s=s.replace("""  function handleDetectLocation() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocation(`${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`);
        setSearched(true);
        clearCenterSelection();
        loadNearby(pos.coords.latitude, pos.coords.longitude);
      },
      () => {
        handleSearch("Bengaluru");
      }
    );
  }""","""  function handleDetectLocation() {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.');
      return;
    }
    setLocationError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setCoords({ lat, lng });
        setLocation(`${lat.toFixed(4)}, ${lng.toFixed(4)}`);
        setSearched(true);
        clearCenterSelection();
        loadNearby(lat, lng);
      },
      () => {
        setLocationError('Could not access your current location. Please enter an address, area, or PIN code.');
      }
    );
  }""",1)
s=s.replace("""  function handleReset() {
    ['mt_query', 'mt_searched', 'mt_location', 'mt_coords', 'mt_radius', 'mt_selectedCategories', 'mt_poiPromotions', 'mt_selectedIds', 'mt_serviceSelections'].forEach((k) => sessionStorage.removeItem(k));
    localStorage.removeItem('btlbro_search');
    setQuery('');
    setSearched(false);
    setLocation('');
    setCoords(null);
    setPois([]);
    setNearbyPlaces([]);
    setSelectedIds([]);
    setSelectedCategories([]);
    setPoiPromotions({});
    setServiceSelections({});
    setShowSuggestions(false);
    setEditingLocation(false);
  }""","""  function handleReset() {
    ['mt_query', 'mt_searched', 'mt_location', 'mt_coords', 'mt_radius', 'mt_selectedCategories', 'mt_poiPromotions', 'mt_selectedIds', 'mt_serviceSelections'].forEach((k) => sessionStorage.removeItem(k));
    localStorage.removeItem('btlbro_search');
    setQuery('');
    setSearched(false);
    setLocation('');
    setCoords(null);
    setPois([]);
    setNearbyPlaces([]);
    setSelectedIds([]);
    setSelectedCategories([]);
    setPoiPromotions({});
    setServiceSelections({});
    setShowSuggestions(false);
    setEditingLocation(false);
    setLocationError('');
    setApiError(false);
  }""",1)
s=s.replace("""  // Initialize and update vanilla Leaflet map
  useEffect(() => {
    if (!coords || !mapRef.current) return;""","""  // Initialize and update vanilla Leaflet map
  useEffect(() => {
    if (!coords || !mapRef.current || viewMode === 'list') return;
    const container = mapRef.current;
    if (leafletMap.current && leafletMap.current.getContainer() !== container) {
      leafletMap.current.remove();
      leafletMap.current = null;
      markersRef.current = [];
      poiMarkersRef.current.clear();
    }""",1)
s=s.replace("""    // Create map if it doesn't exist
    if (!leafletMap.current) {
      leafletMap.current = L.map(mapRef.current, {
        center: [coords.lat, coords.lng],
        zoom: radius <= 5 ? 13 : radius <= 15 ? 11 : 9,
        scrollWheelZoom: false,
        attributionControl: false,
      });
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(leafletMap.current);
    }

    const map = leafletMap.current;
    map.setView([coords.lat, coords.lng], radius <= 5 ? 13 : radius <= 15 ? 11 : 9, { animate: true });""","""    // Create map if it doesn't exist
    if (!leafletMap.current) {
      const zoomForRadius = (r) => (r <= 2 ? 14 : r <= 5 ? 13 : r <= 8 ? 12 : 11);
      leafletMap.current = L.map(mapRef.current, {
        center: [coords.lat, coords.lng],
        zoom: zoomForRadius(radius),
        scrollWheelZoom: false,
        attributionControl: false,
      });
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19 }).addTo(leafletMap.current);
    }

    const map = leafletMap.current;
    map.invalidateSize();""",1)
s=s.replace("""    // Fit bounds to show all filtered POIs if any
    if (filteredPois.length > 0) {
      const bounds = L.latLngBounds([[coords.lat, coords.lng]]);
      filteredPois.forEach((p) => bounds.extend([p.lat, p.lng]));
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
    }
  }, [coords, radius, pois, location, selectedCategories, dynamicCategories, isMobileMap]);""","""    // Fit bounds to show search point + radius, and any filtered POIs.
    const bounds = L.latLngBounds([[coords.lat, coords.lng]]);
    filteredPois.forEach((p) => bounds.extend([p.lat, p.lng]));
    bounds.extend(circle.getBounds().getNorthEast());
    bounds.extend(circle.getBounds().getSouthWest());
    map.fitBounds(bounds.pad(0.12), { maxZoom: 15, animate: true });
    setTimeout(() => { try { map.invalidateSize(); } catch {} }, 120);
  }, [coords, radius, pois, location, selectedCategories, dynamicCategories, isMobileMap, centerPoi, viewMode, searched]);""",1)
s=s.replace("""  // Format a price as INR (3000 -> "₹3,000")""","""  useEffect(() => {
    if (!leafletMap.current || !coords || viewMode === 'list') return;
    const t = setTimeout(() => { try { leafletMap.current.invalidateSize(); } catch {} }, 80);
    return () => clearTimeout(t);
  }, [viewMode, coords, searched]);

  // Format a price as INR (3000 -> "Rs.3,000")""",1)
s=s.replace("📥 Download Excel", "Download Excel")
s=s.replace("BTLbro — Marketing Tool", "BTLbro - Marketing Tool")
start=s.find("""  return (
    <>
      <style>{CSS}</style>
      <section className="mt-section" id="marketing-tool">""")
end=s.find("""                {/* Step prompt + results list""")
if start==-1 or end==-1:
    raise SystemExit('markers not found')
new = r"""  const visiblePois = pois.filter((p) => !p.isCenter);
  const totalFound = visiblePois.length;
  const categoryStats = (() => {
    const map = new Map();
    visiblePois.forEach((p) => {
      const label = getCategoryLabel(p.type);
      if (!map.has(label)) map.set(label, { label, count: 0, type: p.type });
      map.get(label).count += 1;
    });
    return [...map.values()].sort((a, b) => b.count - a.count);
  })();
  const statsToShow = showAllStats ? categoryStats : categoryStats.slice(0, 6);

  return (
    <>
      <style>{CSS}</style>
      <section className={`mt-section ${searched ? 'mt-searched' : ''}`} id="marketing-tool">
        <div className="mt-container">
          {apiError && (<div className="mt-api-error">Can't reach the location service right now. Please try again in a moment.</div>)}
          {locationError && (<div className="mt-api-error mt-api-error-loc" role="status">{locationError}</div>)}
          <div className={`mt-hero ${searched ? 'mt-hero-results' : ''}`}>
            <div className="mt-hero-left">
              <p className="mt-kicker">Marketing Tool</p>
              <h1 className="mt-title">Your next customers could be <span className="mt-accent">right around the corner</span></h1>
              <p className="mt-subtitle">Discover marketing opportunities near your business and reach potential customers in your neighbourhood.</p>
              <div className="mt-form" role="search" aria-label="Find marketing opportunities">
                <label className="mt-field-label" htmlFor="mt-location-input">Business location</label>
                <div className="mt-input-wrap" ref={searched ? resultsWrapperRef : wrapperRef}>
                  <div className="mt-input-row">
                    <div className="mt-input-bar">
                      <Search size={20} className="mt-input-icon" color="#666666" />
                      <input id="mt-location-input" ref={searched ? resultsInputRef : inputRef} type="text" className="mt-input" aria-label="Enter your business address, area or PIN code" placeholder="Enter your business address, area or PIN code" value={searched ? (editingLocation ? query : (location || '')) : query} autoFocus={!searched}
                        onChange={(e) => { typingRef.current = true; if (searched) setEditingLocation(true); setQuery(e.target.value); }}
                        onKeyDown={(e) => { if (e.key === 'Enter') { typingRef.current = false; const val = query.trim(); if (val) { if (searched) setEditingLocation(false); handleSearch(val); } else handleSearch(); } else { handleKeyDown(e); } }}
                        onFocus={() => { if (searched) { setEditingLocation(true); if (typingRef.current && query.length >= 2) setShowSuggestions(true); } else { if (typingRef.current && query.length > 0 && suggestions.length > 0) setShowSuggestions(true); } }} />
                      {(query || (searched && location)) && (<button className="mt-input-clear" onClick={handleReset} title="Clear search" type="button" aria-label="Clear search"><X size={16} /></button>)}
                      <button aria-label="Use my current location" className="mt-input-detect-btn" onClick={handleDetectLocation} type="button" title="Use current location"><Locate size={18} /></button>
                    </div>
                  </div>
                  {showSuggestions && (<div className="mt-suggestions">{suggestions.map((sg) => (<button key={sg} className="mt-suggestion" type="button" onClick={() => { typingRef.current = false; if (searched) setEditingLocation(false); setQuery(sg); handleSearch(sg); }}><MapPin size={15} color="#FF7417" /><span>{sg}</span></button>))}</div>)}
                </div>
                <div className="mt-radius-section">
                  <div className="mt-radius-header"><label className="mt-radius-label" htmlFor="mt-radius">Coverage radius</label><span className="mt-radius-value">{radius} km</span></div>
                  <div className="mt-slider-wrap">
                    <span className="mt-slider-min">1 km</span>
                    <input id="mt-radius" type="range" className="mt-slider" min={1} max={10} step={1} value={radius} onChange={(e) => setRadius(Number(e.target.value))} style={{ '--val': radius }} />
                    <span className="mt-slider-max">10 km</span>
                    <div className="mt-radius-presets">{[2,5,10].map((r)=>(<button key={r} type="button" className={`mt-preset ${radius === r ? "mt-preset-active" : ""}`} onClick={() => setRadius(r)}>{r} km</button>))}</div>
                  </div>
                </div>
                <button className="mt-cta" type="button" onClick={() => { typingRef.current = false; const val = query.trim(); if (val) { if (searched) setEditingLocation(false); handleSearch(val); } else handleSearch(); }}>
                  <span>Discover Opportunities</span>
                  <ArrowRight size={18} aria-hidden="true" className="mt-cta-arrow" />
                </button>
              </div>
            </div>
            <div className="mt-hero-right">
              {!searched ? (
                <div className="mt-motion-wrap"><MarketingDiscoveryMotion className="mt-motion" /></div>
              ) : (
                <div className="mt-discovery">
                  <div className="mt-map-card">
                    <div className="mt-map-top">
                      <div><p className="mt-map-eyebrow">Coverage map</p><h2 className="mt-map-title">{location || 'Selected location'}</h2></div>
                      <div className="mt-view-switch" role="group" aria-label="View mode">
                        {['map','list','both'].map((m)=>(<button key={m} type="button" onClick={() => setViewMode(m)} className={`mt-view-btn ${viewMode === m ? 'active' : ''}`}>{m === 'both' ? 'Both' : m === 'map' ? 'Map' : 'List'}</button>))}
                      </div>
                    </div>
                    {coords && viewMode !== 'list' && (
                      <div className="mt-map-wrap">
                        {loadingPois && (<div className="mt-map-loading"><div className="mt-map-spinner" /> Loading locations...</div>)}
                        <div ref={mapRef} className="mt-map" />
                        {legend.length > 0 && (<div className="mt-legend-wrap"><button type="button" className="mt-legend-info" onClick={() => setLegendOpen((v) => !v)} aria-expanded={legendOpen} aria-label={legendOpen ? 'Hide map legend' : 'Show map legend'} title="Legend"><Info size={17} /></button><div className={`mt-legend${legendOpen ? ' mt-legend-open' : ''}`}>{legend.map((it)=>(<div key={it.label} className="mt-legend-item"><span className="mt-legend-swatch" dangerouslySetInnerHTML={{ __html: markerSvg(it.label) }} /><span className="mt-legend-label">{it.label}</span></div>))}</div></div>)}
                      </div>
                    )}
                    {(!coords || viewMode === 'list') && (<div className="mt-map-listonly">{!coords ? 'Enter a location to view the coverage map.' : 'Map hidden. Switch to Map or Both to view locations on the map.'}</div>)}
                  </div>
                  <div className="mt-stats-panel">
                    <div className="mt-stats-main">
                      <div className="mt-stats-total"><div className="mt-stats-number">{totalFound}</div><div className="mt-stats-label">Marketing locations found</div></div>
                      {categoryStats.length > 6 && (<button type="button" className="mt-viewall-btn" onClick={() => setShowAllStats((v) => !v)}>{showAllStats ? 'Show less' : 'View all'}</button>)}
                    </div>
                    <div className="mt-stats-grid">
                      {statsToShow.map((st) => { const Icon = categoryMetaForType(st.type).icon || MapPin; return (<div key={st.label} className="mt-stat-item"><span className="mt-stat-icon"><Icon size={15} color="#FF7417" /></span><span className="mt-stat-count">{st.count}</span><span className="mt-stat-name">{st.label}</span></div>); })}
                      {categoryStats.length === 0 && !loadingPois && coords && !apiError && !locationError && (<div className="mt-stat-empty">No marketing locations found within this radius.</div>)}
                    </div>
                  </div>
                  <div className="mt-catchments">
                    <div className="mt-catchments-head"><h3 className="mt-catchments-title">Explore marketing opportunities by category</h3><p className="mt-catchments-sub">Select a category to filter the map and results.</p></div>
                    <div className="mt-cats-grid">
                      {dynamicCategories.map((cat) => { const Icon = cat.icon || MapPin; const active = selectedCategories.includes(cat.id) && selectedCategories.length === 1; const count = categoryStats.find((cs) => cs.label === cat.label)?.count || 0; return (<button key={cat.id} type="button" className={`mt-cat-card ${active ? 'selected' : ''}`} onClick={() => { const isActive = selectedCategories.includes(cat.id) && selectedCategories.length === 1; if (isActive) { setSelectedCategories([]); setSelectedIds([]); return; } setSelectedCategories([cat.id]); setSelectedIds([]); }}>{active && <span className="mt-cat-check" aria-hidden="true">✓</span>}<span className="mt-cat-icon"><Icon size={20} /></span><span className="mt-cat-label">{cat.label}</span><span className="mt-cat-count">{count} locations</span></button>); })}
                    </div>
                  </div>
                  <div ref={resultsRef} />
                  <div className="mt-results">
"""
s = s[:start] + new + s[end:]
s = re.sub(r"""\{/\* Step prompt \+ results list.*?\*/\}\s*<div ref=\{resultsRef\}>\s*\{selectedCategories\.length === 0 && \(\s*<div className=\"mt-step-note\">.*?</div>\s*\)\}\s*</div>""","""                    {selectedCategories.length === 0 && pois.length > 0 && !loadingPois && (<div className="mt-step-note"><MousePointerClick size={16} aria-hidden="true" /><span>Select a category above to see matching locations on the map and in the list.</span></div>)}""", s, flags=re.S)
s = re.sub(r"""\{/\* Empty state.*?\*/\}\s*\{searched && !loadingPois && pois\.length === 0 && \(\s*<div className=\"mt-empty-note\">.*?</div>\s*\)\}""","""                {searched && !loadingPois && !apiError && !locationError && coords && pois.length === 0 && (<div className="mt-empty-note">No marketing locations found within this radius. Try another location or adjust your coverage radius.</div>)}""", s, flags=re.S)
s = s.replace("""<span aria-hidden=\"true\" className=\"mt-cta-arrow\">→</span>""","""<ArrowRight size={18} aria-hidden=\"true\" className=\"mt-cta-arrow\" />""")
# css
css_start = s.find("const CSS = `")
css_end = s.find("`;", css_start)
orig_css = s[css_start+13:css_end]
keep_from = orig_css.find(".mt-empty-note")
keep = orig_css[keep_from:] if keep_from!=-1 else orig_css
css = r"""const CSS = `
.mt-section { width: 100%; background: #FFFFFF; padding: 56px 0 56px; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #111111; }
.mt-container { max-width: 1440px; margin: 0 auto; width: 100%; padding: 0 56px; box-sizing: border-box; }
.mt-hero { display: grid; grid-template-columns: minmax(0, 45fr) minmax(0, 55fr); gap: 48px; align-items: center; min-height: calc(100svh - 140px); transition: grid-template-columns .55s ease, gap .55s ease, min-height .55s ease; }
.mt-hero.mt-hero-results { grid-template-columns: minmax(0, 28fr) minmax(0, 72fr); gap: 28px; align-items: start; min-height: auto; }
.mt-hero-left { min-width: 0; max-width: 620px; }
.mt-hero-results .mt-hero-left { position: sticky; top: 92px; max-width: 360px; align-self: start; }
.mt-hero-right { min-width: 0; width: 100%; }
.mt-kicker { margin: 0 0 14px; font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #666666; }
.mt-title { font-family: 'Manrope', 'Inter', sans-serif; font-size: clamp(38px, 3.9vw, 56px); font-weight: 800; letter-spacing: -0.03em; color: #111111; line-height: 1.08; margin: 0; max-width: 640px; }
.mt-hero-results .mt-title { font-size: clamp(30px, 2.2vw, 34px); line-height: 1.15; max-width: 340px; }
.mt-accent { color: #FF7417; }
.mt-subtitle { font-size: 17px; color: #666666; margin: 20px 0 0; line-height: 1.7; max-width: 560px; font-weight: 400; }
.mt-hero-results .mt-subtitle { font-size: 14px; line-height: 1.6; margin-top: 12px; max-width: 340px; }
.mt-form { margin-top: 34px; max-width: 620px; display: flex; flex-direction: column; gap: 22px; }
.mt-hero-results .mt-form { margin-top: 20px; gap: 14px; max-width: 360px; }
.mt-field-label { display: block; font-size: 14px; font-weight: 600; color: #111111; margin-bottom: 10px; }
.mt-hero-results .mt-field-label { margin-bottom: 8px; font-size: 13px; }
.mt-input-wrap { position: relative; width: 100%; z-index: 200; }
.mt-input-row { display: flex; align-items: center; gap: 12px; width: 100%; box-sizing: border-box; }
.mt-input-bar { display: flex; align-items: center; gap: 12px; flex: 1; min-width: 0; min-height: 60px; border: 1px solid #E5E5E5; border-radius: 14px; padding: 0 8px 0 18px; background: #FFFFFF; transition: border-color 0.2s ease, box-shadow 0.2s ease; }
.mt-hero-results .mt-input-bar { min-height: 52px; }
.mt-input-bar:focus-within { border-color: #FF7417; box-shadow: 0 0 0 4px rgba(255,116,23,0.10); background: #fff; }
.mt-input-icon { flex-shrink: 0; }
.mt-input { flex: 1; min-width: 0; border: none; background: none; font-family: 'Inter', sans-serif; font-size: 16px; font-weight: 500; color: #111111; outline: none; height: 58px; }
.mt-hero-results .mt-input { font-size: 15px; height: 50px; }
.mt-input::placeholder { color: #8A8A8A; }
.mt-input-clear { width: 34px; height: 34px; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center; color: #666666; background: transparent; border: none; cursor: pointer; flex-shrink: 0; }
.mt-input-clear:hover { background: #F7F7F7; color: #111111; }
.mt-input-detect-btn { width: 42px; height: 42px; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center; color: #666666; background: transparent; border: none; cursor: pointer; flex-shrink: 0; }
.mt-input-detect-btn:hover { background: #FFF3EB; color: #FF7417; }
.mt-section .mt-cta { width: 100%; min-height: 58px; border: none; border-radius: 14px; background: #FF7417; color: #FFFFFF; font-family: 'Inter', sans-serif; font-size: 16px; font-weight: 600; display: inline-flex; align-items: center; justify-content: center; gap: 10px; cursor: pointer; transition: transform 0.15s ease, background-color 0.2s ease, box-shadow 0.2s ease; box-shadow: 0 8px 20px rgba(255,116,23,0.18); }
.mt-hero-results .mt-cta { min-height: 50px; font-size: 15px; }
.mt-section .mt-cta:hover { background: #EC6510; transform: translateY(-1px); }
.mt-section .mt-cta:active { transform: translateY(0); }
.mt-section .mt-cta:focus-visible, .mt-preset:focus-visible, .mt-input-detect-btn:focus-visible, .mt-input-clear:focus-visible, .mt-suggestion:focus-visible, .mt-view-btn:focus-visible, .mt-cat-card:focus-visible, .mt-viewall-btn:focus-visible { outline: 2px solid #FF7417; outline-offset: 2px; }
.mt-cta-arrow { flex-shrink: 0; }
.mt-suggestions { position: absolute; top: calc(100% + 8px); left: 0; right: 0; background: #fff; border: 1px solid #E5E5E5; border-radius: 14px; box-shadow: 0 10px 30px rgba(17,17,17,0.08); overflow: hidden; z-index: 1000; }
.mt-suggestion { display: flex; align-items: center; gap: 10px; width: 100%; padding: 13px 16px; font-size: 14px; font-family: 'Inter', sans-serif; color: #333; border: none; border-bottom: 1px solid #F0F0F0; background: #fff; transition: background 0.15s ease; text-align: left; cursor: pointer; }
.mt-suggestion:hover { background: #FAF9F7; }
.mt-suggestion:last-child { border-bottom: none; }
.mt-radius-section { padding: 0; }
.mt-radius-header { display: flex; align-items: flex-end; justify-content: space-between; margin-bottom: 12px; }
.mt-hero-results .mt-radius-header { margin-bottom: 10px; }
.mt-radius-label { font-size: 14px; font-weight: 600; color: #111111; font-family: 'Inter', sans-serif; }
.mt-radius-value { font-size: 24px; font-weight: 700; color: #FF7417; font-family: 'Manrope', sans-serif; line-height: 1; }
.mt-hero-results .mt-radius-value { font-size: 20px; }
.mt-slider-wrap { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }
.mt-hero-results .mt-slider-wrap { gap: 10px; }
.mt-slider-min, .mt-slider-max { font-size: 12px; color: #666666; font-family: 'Inter', sans-serif; white-space: nowrap; }
.mt-slider { flex: 1 1 180px; -webkit-appearance: none; appearance: none; height: 4px; border-radius: 999px; background: linear-gradient(to right, #FF7417 0%, #FF7417 calc((var(--val) - 1) / 9 * 100%), #E5E5E5 calc((var(--val) - 1) / 9 * 100%), #E5E5E5 100%); outline: none; cursor: pointer; }
.mt-slider::-webkit-slider-thumb { -webkit-appearance: none; width: 20px; height: 20px; border-radius: 50%; background: #FF7417; border: 3px solid #fff; box-shadow: 0 1px 6px rgba(0,0,0,0.18); cursor: pointer; }
.mt-slider::-moz-range-thumb { width: 20px; height: 20px; border-radius: 50%; background: #FF7417; border: 3px solid #fff; box-shadow: 0 1px 6px rgba(0,0,0,0.18); cursor: pointer; }
.mt-radius-presets { display: flex; gap: 8px; margin-left: auto; }
.mt-preset { padding: 9px 16px; border-radius: 10px; font-size: 14px; font-weight: 600; font-family: 'Inter', sans-serif; color: #666666; background: #F7F7F7; border: 1px solid #E5E5E5; cursor: pointer; transition: all 0.15s ease; }
.mt-hero-results .mt-preset { padding: 8px 12px; font-size: 13px; }
.mt-preset:hover { background: #FFF3EB; color: #FF7417; border-color: #FFD7C2; }
.mt-preset-active { background: #FFF3EB; color: #FF7417; border-color: #FF7417; }
.mt-discovery { display: flex; flex-direction: column; gap: 14px; animation: mtReveal .6s ease both; }
@keyframes mtReveal { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
.mt-map-card { background: #fff; border: 1px solid #E5E5E5; border-radius: 16px; overflow: hidden; }
.mt-map-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; padding: 18px 20px; border-bottom: 1px solid #F0F0F0; }
.mt-map-eyebrow { margin: 0 0 4px; font-size: 11px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: #666; }
.mt-map-title { margin: 0; font-family: 'Manrope', 'Inter', sans-serif; font-size: 20px; font-weight: 700; color: #111; line-height: 1.25; }
.mt-view-switch { display: inline-flex; background: #F7F7F7; border: 1px solid #E5E5E5; border-radius: 10px; padding: 3px; gap: 3px; flex-shrink: 0; }
.mt-view-btn { border: none; background: transparent; color: #666; font-size: 13px; font-weight: 600; font-family: 'Inter', sans-serif; padding: 8px 12px; border-radius: 7px; cursor: pointer; }
.mt-view-btn.active { background: #fff; color: #FF7417; box-shadow: 0 1px 2px rgba(0,0,0,.06); }
.mt-map-wrap { position: relative; height: 460px; min-height: 320px; }
.mt-map { width: 100%; height: 100%; background: #F7F7F7; }
.mt-map-loading { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 10px; background: rgba(255,255,255,.72); z-index: 500; font-size: 14px; color: #666; }
.mt-map-spinner { width: 18px; height: 18px; border: 2px solid #E5E5E5; border-top-color: #FF7417; border-radius: 50%; animation: mtSpin .8s linear infinite; }
@keyframes mtSpin { to { transform: rotate(360deg); } }
.mt-map-listonly { padding: 28px 20px; font-size: 14px; color: #666; background: #FAFAFA; }
.mt-stats-panel { background: #fff; border: 1px solid #E5E5E5; border-radius: 16px; padding: 18px 20px; }
.mt-stats-main { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin-bottom: 16px; }
.mt-stats-total { display: flex; align-items: baseline; gap: 12px; flex-wrap: wrap; }
.mt-stats-number { font-family: 'Manrope', 'Inter', sans-serif; font-size: 36px; font-weight: 800; color: #111; line-height: 1; }
.mt-stats-label { font-size: 14px; color: #666; font-weight: 500; }
.mt-viewall-btn { border: 1px solid #E5E5E5; background: #fff; color: #111; font-size: 13px; font-weight: 600; font-family: 'Inter', sans-serif; padding: 9px 14px; border-radius: 10px; cursor: pointer; white-space: nowrap; }
.mt-viewall-btn:hover { border-color: #FF7417; color: #FF7417; }
.mt-stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px 18px; }
.mt-stat-item { display: flex; align-items: center; gap: 8px; min-width: 0; }
.mt-stat-icon { width: 28px; height: 28px; border-radius: 8px; background: #FFF4EC; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
.mt-stat-count { font-size: 15px; font-weight: 700; color: #111; min-width: 18px; }
.mt-stat-name { font-size: 13px; color: #666; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mt-stat-empty { font-size: 14px; color: #666; padding: 4px 0; }
.mt-catchments { background: #fff; border: 1px solid #E5E5E5; border-radius: 16px; padding: 20px; }
.mt-catchments-head { margin-bottom: 16px; }
.mt-catchments-title { margin: 0; font-family: 'Manrope', 'Inter', sans-serif; font-size: 20px; font-weight: 700; color: #111; line-height: 1.25; }
.mt-catchments-sub { margin: 6px 0 0; font-size: 14px; color: #666; }
.mt-cats-grid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 10px; }
.mt-cat-card { position: relative; min-height: 96px; padding: 14px 12px; border-radius: 12px; border: 1px solid #E5E5E5; background: #FFFFFF; display: flex; flex-direction: column; align-items: flex-start; justify-content: flex-start; gap: 6px; cursor: pointer; text-align: left; transition: border-color .18s ease, background-color .18s ease, transform .18s ease; box-sizing: border-box; }
.mt-cat-card:hover { border-color: #FFB98A; background: #FFF9F5; }
.mt-cat-card.selected { border-color: #FF7417; background: #FFF7F2; }
.mt-cat-check { position: absolute; top: 10px; right: 10px; width: 18px; height: 18px; border-radius: 50%; background: #FF7417; color: #fff; font-size: 11px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; }
.mt-cat-icon { width: 34px; height: 34px; border-radius: 10px; background: #F7F7F7; color: #FF7417; display: inline-flex; align-items: center; justify-content: center; }
.mt-cat-card.selected .mt-cat-icon { background: #FFE9DB; }
.mt-cat-label { font-size: 13px; font-weight: 600; color: #111; line-height: 1.35; font-family: 'Inter', sans-serif; }
.mt-cat-count { font-size: 11px; color: #666; margin-top: auto; }
.mt-results { margin-top: 0; }
.mt-api-error { max-width: 1440px; margin: 0 0 18px; padding: 10px 16px; border: 1px solid #F2C94C; background: #FFF8E6; color: #8A6D1A; border-radius: 10px; font-size: 13.5px; font-family: 'Inter', sans-serif; line-height: 1.5; }
.mt-api-error-loc { border-color: #F2C2A5; background: #FFF7F2; color: #8A4B1A; }
.mt-motion { width: 100%; max-width: 100%; aspect-ratio: 1 / 1; border-radius: 0 !important; background: transparent !important; box-shadow: none !important; overflow: visible; }
.mt-hero-right .bm-film { border-radius: 0; background: transparent; pointer-events: none; }
.mt-motion-wrap { animation: mtReveal .55s ease; }
@media (max-width: 1100px) {
  .mt-hero, .mt-hero.mt-hero-results { grid-template-columns: 1fr; min-height: auto; gap: 24px; align-items: start; }
  .mt-hero-left, .mt-hero-results .mt-hero-left { max-width: 760px; position: static; }
  .mt-hero-right { max-width: 100%; width: 100%; order: 2; }
  .mt-cats-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
@media (max-width: 768px) { .mt-section { box-sizing: border-box; } .mt-container { padding: 0 28px; } .mt-map-wrap { height: 380px; } .mt-cats-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 640px) {
  .mt-section { padding: 28px 0 40px; }
  .mt-container { padding: 0 20px; }
  .mt-title, .mt-hero-results .mt-title { font-size: clamp(30px, 8.4vw, 38px); max-width: none; }
  .mt-subtitle, .mt-hero-results .mt-subtitle { font-size: 15px; line-height: 1.6; max-width: none; }
  .mt-form { margin-top: 24px; gap: 18px; }
  .mt-radius-presets { margin-left: 0; width: 100%; }
  .mt-preset { flex: 1; min-height: 44px; }
  .mt-slider-min, .mt-slider-max { display: none; }
  .mt-map-top { flex-direction: column; align-items: stretch; }
  .mt-view-switch { width: 100%; }
  .mt-view-btn { flex: 1; }
  .mt-map-wrap { height: 320px; }
  .mt-stats-main { flex-direction: column; align-items: flex-start; }
  .mt-stats-number { font-size: 34px; }
  .mt-cats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .mt-cat-card { min-height: 92px; }
}
"""
s = s[:css_start] + css + keep + "\n`;" + s[css_end+2:]
s = s.replace('\u2014','-').replace('\u2013','-').replace('\u2022','-').replace('•','-').replace('·','-')
(root/"src/pages/MarketingTool.jsx").write_text(s, encoding="utf-8")
print('ok', s.count('<div')-s.count('</div>'))

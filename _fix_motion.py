from pathlib import Path

p = Path(r"src/pages/MarketingTool.jsx")
s = p.read_text(encoding="utf-8")

old = """import L from "leaflet";
import "leaflet/dist/leaflet.css";"""
new = """import L from "leaflet";
import "leaflet/dist/leaflet.css";

import MarketingDiscoveryMotion from "../components/marketingMotion/MarketingDiscoveryMotion.jsx";"""
assert old in s
s = s.replace(old, new, 1)

s = s.replace("  ArrowLeft,", "  ArrowLeft,\n  ArrowRight,", 1)
s = s.replace(
    "const [radius, setRadius] = useState(() => loadSession('mt_radius', 10));",
    "const [radius, setRadius] = useState(() => loadSession('mt_radius', 5));",
    1,
)
s = s.replace(
    "  const [viewMode, setViewMode] = useState('both');",
    "  const [viewMode, setViewMode] = useState('both');\n  const [locationError, setLocationError] = useState('');",
    1,
)

# Search/resolve errors
s = s.replace(
    """    setSearched(true);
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
  }""",
    """    setSearched(true);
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
  }""",
    1,
)

s = s.replace(
    """  function handleDetectLocation() {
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
  }""",
    """  function handleDetectLocation() {
    if (!navigator.geolocation) { setLocationError('Geolocation is not supported by your browser.'); return; }
    setLocationError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude; const lng = pos.coords.longitude;
        setCoords({ lat, lng });
        setLocation(`${lat.toFixed(4)}, ${lng.toFixed(4)}`);
        setSearched(true);
        clearCenterSelection();
        loadNearby(lat, lng);
      },
      () => { setLocationError('Could not access your current location. Please enter an address, area, or PIN code.'); }
    );
  }""",
    1,
)

s = s.replace(
    """    setShowSuggestions(false);
    setEditingLocation(false);
  }""",
    """    setShowSuggestions(false);
    setEditingLocation(false);
    setLocationError('');
    setApiError(false);
  }""",
    1,
)

# UI: pre-search motion + CTA
old = """            {!searched ? (
              /* ---- Search state ---- */
              <div className="mt-search">
                <div className="mt-input-wrap" ref={wrapperRef} style={{width:'100%', display:'block'}}>
                  <div className="mt-input-row">
                    <div className="mt-input-bar">
                    <Search size={18} className="mt-input-icon" color="#949494" />
                    <input
                      ref={inputRef}
                      type="text"
                      className="mt-input"
                      aria-label="Search pin code, city, or location"
                      placeholder="Search pin code, city, or location..."
                      value={query}
                      autoFocus
                      onChange={(e) => { typingRef.current = true; setQuery(e.target.value); }}
                      onKeyDown={handleKeyDown}
                      onFocus={() => typingRef.current && query.length > 0 && suggestions.length > 0 && setShowSuggestions(true)}
                    />
                    {query && (
                      <button className="mt-input-clear" onClick={handleReset} title="Clear search">
                        ✕
                      </button>
                    )}
                    <button aria-label="Use my current location" className="mt-input-detect-btn" onClick={handleDetectLocation}>
                      <Locate size={14} />
                    </button>
                    </div>
                    <button className="mt-input-search-btn" onClick={() => handleSearch()}>
                      Search Location
                    </button>
                  </div>

                  {showSuggestions && (
                    <div className="mt-suggestions">
                      {suggestions.map((s) => (
                        <button
                          key={s}
                          className="mt-suggestion"
                          onClick={() => { setQuery(s); handleSearch(s); }}
                        >
                          <MapPin size={14} color="#F2701D" />
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>







              </div>
            ) : ("""
new = """            {!searched ? (
              /* ---- Search state ---- */
              <div className="mt-search-hero">
                <div className="mt-search">
                  <div className="mt-input-wrap" ref={wrapperRef} style={{width:'100%', display:'block'}}>
                    <div className="mt-input-row">
                      <div className="mt-input-bar">
                      <Search size={18} className="mt-input-icon" color="#949494" />
                      <input
                        ref={inputRef}
                        type="text"
                        className="mt-input"
                        aria-label="Search pin code, city, or location"
                        placeholder="Search pin code, city, or location..."
                        value={query}
                        autoFocus
                        onChange={(e) => { typingRef.current = true; setQuery(e.target.value); }}
                        onKeyDown={handleKeyDown}
                        onFocus={() => typingRef.current && query.length > 0 && suggestions.length > 0 && setShowSuggestions(true)}
                      />
                      {query && (
                        <button className="mt-input-clear" onClick={handleReset} title="Clear search" aria-label="Clear search">
                          <X size={16} />
                        </button>
                      )}
                      <button aria-label="Use my current location" className="mt-input-detect-btn" onClick={handleDetectLocation}>
                        <Locate size={14} />
                      </button>
                      </div>
                      <button className="mt-input-search-btn" onClick={() => handleSearch()}>
                        <span>Discover Opportunities</span>
                        <ArrowRight size={18} aria-hidden="true" />
                      </button>
                    </div>

                    {showSuggestions && (
                      <div className="mt-suggestions">
                        {suggestions.map((s) => (
                          <button
                            key={s}
                            className="mt-suggestion"
                            onClick={() => { setQuery(s); handleSearch(s); }}
                          >
                            <MapPin size={14} color="#F2701D" />
                            {s}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="mt-motion-wrap">
                  <MarketingDiscoveryMotion className="mt-motion" />
                </div>
              </div>
            ) : ("""
assert old in s, "search block not found"
s = s.replace(old, new, 1)

# errors / empty states
s = s.replace(
    """          {apiError && (
            <div className="mt-api-error">
              ⚠ Can't reach the BTLbro API (localhost:8081). Autocomplete and live map data are off — start the server (`cd server && npm run dev`) and refresh.
            </div>
          )}""",
    """          {apiError && (
            <div className="mt-api-error">
              Can't reach the location service right now. Please try again in a moment.
            </div>
          )}
          {locationError && (
            <div className="mt-api-error mt-api-error-loc" role="status">{locationError}</div>
          )}""",
    1,
)

s = s.replace(
    """                {/* Step prompt + results list — scrolled into view on catchment pick */}
                <div ref={resultsRef}>
                  {selectedCategories.length === 0 && (
                    <div className="mt-step-note">
                      <MousePointerClick size={16} aria-hidden="true" />
                      Select a catchment above to see matching locations on the map and in the list.
                    </div>
                  )}
                </div>""",
    """                <div ref={resultsRef} />""",
    1,
)

s = s.replace(
    """                {/* Empty state — nothing in the sheet yet */}
                {searched && !loadingPois && pois.length === 0 && (
                  <div className="mt-empty-note">
                    No catchment locations found yet. Add places to the Google Sheet
                    (one tab per catchment) and sync from the Admin Panel.
                  </div>
                )}""",
    """                {searched && !loadingPois && !apiError && !locationError && coords && pois.length === 0 && (
                  <div className="mt-empty-note">
                    No marketing locations found within this radius. Try another location or adjust your coverage radius.
                  </div>
                )}""",
    1,
)

# characters
s = s.replace("📥 Download Excel", "Download Excel")
s = s.replace("BTLbro — Marketing Tool", "BTLbro - Marketing Tool")
s = s.replace("—", "-").replace("–", "-").replace("•", "-").replace("·", "-").replace("’", "'").replace("“", '"').replace("”", '"')
s = s.replace("₹", "Rs.")

# CSS additions
css_add = """
.mt-search-hero { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr); gap: 24px; align-items: center; }
.mt-motion-wrap { min-width: 0; width: 100%; }
.mt-motion { width: 100%; max-width: 100%; aspect-ratio: 1 / 1; border-radius: 0 !important; background: transparent !important; box-shadow: none !important; overflow: visible; }
.mt-motion-wrap .bm-film { border-radius: 0; background: transparent; }
.mt-input-search-btn { display: inline-flex; align-items: center; gap: 10px; }
.mt-api-error-loc { border-color: #F2C2A5; background: #FFF7F2; color: #8A4B1A; }
@media (max-width: 980px) { .mt-search-hero { grid-template-columns: 1fr; } .mt-motion-wrap { order: 2; } }
"""
s = s.replace(".mt-search {", css_add + ".mt-search {", 1)

p.write_text(s, encoding="utf-8")
print("ok")

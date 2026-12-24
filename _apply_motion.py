from pathlib import Path
p = Path(r"D:\btlbrocrm-main (1)\btlbrocrm-main\src\pages\MarketingTool.jsx")
s = p.read_text(encoding="utf-8")
start = s.index('              /* ---- Search state ---- */')
end = s.index('            ) : (\n              /* ---- Results state ---- */', start)
new = '''              /* ---- Search state ---- */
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
                        Discover Opportunities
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
'''
s = s[:start] + new + s[end:]
css_add = """.mt-search-hero { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr); gap: 24px; align-items: center; }
.mt-motion-wrap { min-width: 0; width: 100%; }
.mt-motion { width: 100%; max-width: 100%; aspect-ratio: 1 / 1; border-radius: 0 !important; background: transparent !important; box-shadow: none !important; overflow: visible; }
.mt-motion-wrap .bm-film { border-radius: 0; background: transparent; }
@media (max-width: 980px) { .mt-search-hero { grid-template-columns: 1fr; } .mt-motion-wrap { order: 2; } }
.mt-search {"""
assert '.mt-search {' in s and '.mt-search-hero {' not in s
s = s.replace('.mt-search {', css_add, 1)
p.write_text(s, encoding="utf-8")
print("ok")

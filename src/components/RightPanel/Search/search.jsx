'use client';

import { useEffect, useRef, useState } from 'react';
import { Search, X, SlidersHorizontal } from 'lucide-react';
import styles from './search.module.css';
import SearchResults from './search-results';

export default function SearchPanel({ onClose }) {
    const panelRef = useRef();
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState({});
    const [recentSearches, setRecentSearches] = useState([]);
    const [isFocused, setIsFocused] = useState(false);

    const [filters, setFilters] = useState({
        projects: false,
        tasks: false,
        spaces: false,
    });

    // Load recent from localStorage
    useEffect(() => {
        const stored = localStorage.getItem('recentSearches');
        if (stored) {
            setRecentSearches(JSON.parse(stored));
        }
    }, []);

    // Handle click outside modal
    useEffect(() => {
        function handleClickOutside(event) {
            if (panelRef.current && !panelRef.current.contains(event.target)) {
                storeQueryAndClose();
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [searchQuery]);

    // Fetch search results
    useEffect(() => {
        if (!searchQuery.trim()) {
            setSearchResults({});
            return;
        }

        const fetchResults = async () => {
            try {
                const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`);
                const data = await res.json();
                setSearchResults(data);
            } catch (err) {
                console.error('Search failed', err);
            }
        };

        fetchResults();
    }, [searchQuery]);

    const handleInputChange = (e) => {
        setSearchQuery(e.target.value);
    };

    const storeQuery = (query) => {
        if (!query.trim()) return;
        const updated = [query, ...recentSearches.filter((q) => q !== query)].slice(0, 5);
        localStorage.setItem('recentSearches', JSON.stringify(updated));
        setRecentSearches(updated);
    };

    const storeQueryAndClose = () => {
        if (searchQuery.trim()) storeQuery(searchQuery);
        setSearchQuery('');
        setSearchResults({});
        onClose();
    };

    const handleResultClick = () => {
        if (searchQuery.trim()) storeQuery(searchQuery);
        setSearchQuery('');
        setSearchResults({});
        onClose();
    };

    const handleRecentClick = (query) => {
        setSearchQuery(query);
    };

    const handleRemoveRecent = (query) => {
        const updated = recentSearches.filter((q) => q !== query);
        localStorage.setItem('recentSearches', JSON.stringify(updated));
        setRecentSearches(updated);
    };

    const toggleFilter = (key) => {
        setFilters(prev => ({
            ...prev,
            [key]: !prev[key]
        }));
    };

    const activeFilters = Object.values(filters).some(Boolean) ? filters : {
        projects: true,
        tasks: true,
        spaces: true
    };

    return (
        <div className={styles['main-container']} ref={panelRef}>
            <div className={`flex items-center justify-between w-full p-3 border-b border-gray-100 transition-colors duration-200 ${isFocused ? 'bg-gray-50/50' : 'bg-white'}`}>
                <div className="flex items-center flex-1 gap-3 px-2">
                    <Search className={`w-4 h-4 transition-colors ${isFocused ? 'text-blue-500' : 'text-gray-400'}`} />
                    <input
                        type='text'
                        value={searchQuery}
                        onChange={handleInputChange}
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => setIsFocused(false)}
                        className="w-full bg-transparent text-[14px] text-gray-900 outline-none placeholder:text-gray-400"
                        placeholder='Search for projects, tasks, or spaces...'
                        autoFocus
                    />
                </div>
                <button 
                    onClick={storeQueryAndClose}
                    className="flex items-center justify-center w-8 h-8 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-200"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>

            {/* Filter buttons */}
            <div className="flex items-center gap-4 px-5 py-3 border-b border-gray-50 bg-gray-50/30">
                <SlidersHorizontal className="w-4 h-4 text-gray-400" />
                <div className="flex items-center gap-2">
                    <button
                        className={`px-3 py-1.5 text-xs font-medium rounded-full transition-all ${filters.projects ? 'bg-purple-100 text-purple-700 border-purple-200' : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'} border`}
                        onClick={() => toggleFilter('projects')}
                    >
                        Projects
                    </button>
                    <button
                        className={`px-3 py-1.5 text-xs font-medium rounded-full transition-all ${filters.tasks ? 'bg-green-100 text-green-700 border-green-200' : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'} border`}
                        onClick={() => toggleFilter('tasks')}
                    >
                        Tasks
                    </button>
                    <button
                        className={`px-3 py-1.5 text-xs font-medium rounded-full transition-all ${filters.spaces ? 'bg-red-100 text-red-700 border-red-200' : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'} border`}
                        onClick={() => toggleFilter('spaces')}
                    >
                        Spaces
                    </button>
                </div>
            </div>

            <div className={styles['frame-a']}>
                {/* Recent Searches */}
                {recentSearches.length > 0 && (
                    <div className={styles['frame-b']}>
                        <div className={styles['icon-text']}>
                            <div className={styles['folder-notch']}></div>
                            <div className={styles['text-c']}>
                                <span className={styles['text-d']}>Recent Searches</span>
                            </div>
                        </div>
                        <div className={styles['recent-searches']}>
                            {recentSearches.map((query, index) => (
                                <div key={index} className={styles['text-e']}>
                                    <span
                                        className={styles['helloword-topics']}
                                        onClick={() => handleRecentClick(query)}
                                    >
                                        {query}
                                    </span>
                                    <div
                                        className={styles['x']}
                                        onClick={() => handleRemoveRecent(query)}
                                    ></div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Search Results */}
                <SearchResults
                    results={searchResults}
                    query={searchQuery}
                    onResultClick={handleResultClick}
                    filters={activeFilters} // ✅ pass selected filters
                />
            </div>
        </div>
    );
}

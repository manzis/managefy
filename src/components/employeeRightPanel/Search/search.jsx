'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './search.module.css';
import SearchResults from './search-results';

export default function SearchPanel({ onClose }) {
    const panelRef = useRef();
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState({});
    const [recentSearches, setRecentSearches] = useState([]);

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
                const res = await fetch(`/api/searchEmp?q=${encodeURIComponent(searchQuery)}`);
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
            <div className={styles['frame-1']}>
                <div className={styles['frame-2']}>
                    <div className={styles['frame-3']}>
                        <div className={styles['magnifying-glass']}></div>
                        <input
                            type='text'
                            value={searchQuery}
                            onChange={handleInputChange}
                            className={styles['search-input']}
                            placeholder='Search...'
                            autoFocus
                        />
                    </div>
                </div>
                <div className={styles['close-button']} onClick={storeQueryAndClose}>
                    <div className={styles['close-button-4']}></div>
                </div>
            </div>

            {/* Filter buttons */}
            <div className={styles['frame-5']}>
                <div className={styles['sliders']}></div>
                <div className={styles['frame-6']}>
                    <div
                        className={`${styles['text']} ${filters.projects ? styles['active'] : ''}`}
                        onClick={() => toggleFilter('projects')}
                    >
                        <span className={styles['projects']}>Projects</span>
                    </div>
                    <div
                        className={`${styles['text-7']} ${filters.tasks ? styles['active'] : ''}`}
                        onClick={() => toggleFilter('tasks')}
                    >
                        <span className={styles['tasks']}>Tasks</span>
                    </div>
                    <div
                        className={`${styles['text-8']} ${filters.spaces ? styles['active'] : ''}`}
                        onClick={() => toggleFilter('spaces')}
                    >
                        <span className={styles['spaces']}>Spaces</span>
                    </div>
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

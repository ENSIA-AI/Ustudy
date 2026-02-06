import { useState, useEffect, createContext, useContext } from 'react';

const CourseRefreshContext = createContext();

export function CourseRefreshProvider({ children }) {
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    const triggerRefresh = () => {
        setRefreshTrigger(prev => prev + 1);
    };

    return (
        <CourseRefreshContext.Provider value={{ refreshTrigger, triggerRefresh }}>
            {children}
        </CourseRefreshContext.Provider>
    );
}

export function useCourseRefresh() {
    const context = useContext(CourseRefreshContext);
    if (!context) {
        return { refreshTrigger: 0, triggerRefresh: () => { } };
    }
    return context;
}

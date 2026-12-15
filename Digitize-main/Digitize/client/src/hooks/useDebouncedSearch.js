import { useEffect, useRef } from 'react'

/**
 * Custom hook for debounced search functionality
 * @param {string} inputValue - The current input value to search for
 * @param {number} delay - Delay in milliseconds before triggering search
 * @param {function} onSearch - Callback function to execute when search should be triggered
 */
export function useDebouncedSearch(inputValue, delay, onSearch) {
  const timeoutRef = useRef(null)
  const previousInputRef = useRef(inputValue)

  useEffect(() => {
    // Clear any existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    // Only set up a new timeout if the input has actually changed
    if (inputValue !== previousInputRef.current) {
      previousInputRef.current = inputValue
      
      // Set up new timeout
      timeoutRef.current = setTimeout(() => {
        onSearch(inputValue)
      }, delay)
    }

    // Cleanup function to clear timeout on unmount or dependency change
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [inputValue, delay, onSearch])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])
}

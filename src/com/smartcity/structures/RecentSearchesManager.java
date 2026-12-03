package com.smartcity.structures;

import java.util.ArrayList;
import java.util.LinkedList;
import java.util.List;

/**
 * Manages the recent search history for a user session using a bounded Deque.
 * Keeps up to the last 5 search queries in most-recent-first order.
 */
public class RecentSearchesManager {
    private static final int MAX_CAPACITY = 5;
    private final LinkedList<String> deque;

    /**
     * Creates an empty {@code RecentSearchesManager}.
     */
    public RecentSearchesManager() {
        this.deque = new LinkedList<>();
    }

    /**
     * Records a search query in the user's session history.
     * Blank or null queries are ignored. If the query already exists, it is
     * moved to the front; if capacity is exceeded, the oldest entry is removed.
     *
     * @param query the search query to record
     */
    public void addSearch(String query) {
        if (query == null) {
            return;
        }
        String trimmed = query.trim();
        if (trimmed.isEmpty()) {
            return;
        }

        if (deque.contains(trimmed)) {
            deque.remove(trimmed);
        }

        if (deque.size() >= MAX_CAPACITY) {
            deque.removeLast();
        }

        deque.addFirst(trimmed);
    }

    /**
     * Retrieves the list of recent searches from most recent to oldest.
     *
     * @return a list containing up to 5 recent search queries
     */
    public List<String> getSearchHistory() {
        return new ArrayList<>(deque);
    }

    /**
     * Clears all recorded search history for the current session.
     */
    public void clear() {
        deque.clear();
    }
}

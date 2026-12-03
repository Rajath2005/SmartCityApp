package com.smartcity.structures;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

public class RecentSearchesManagerTest {

    private RecentSearchesManager manager;

    @BeforeEach
    public void setUp() {
        manager = new RecentSearchesManager();
    }

    @Test
    public void testEmptyHistory() {
        assertTrue(manager.getSearchHistory().isEmpty(), "Search history should be empty initially");
    }

    @Test
    public void testAddSearchAndOrder() {
        manager.addSearch("Park");
        manager.addSearch("Museum");
        manager.addSearch("Cafe");

        List<String> history = manager.getSearchHistory();
        assertEquals(3, history.size());
        assertEquals("Cafe", history.get(0), "Most recent search should be first");
        assertEquals("Museum", history.get(1));
        assertEquals("Park", history.get(2), "Oldest search should be last");
    }

    @Test
    public void testMaxCapacityFive() {
        for (int i = 1; i <= 7; i++) {
            manager.addSearch("Query " + i);
        }

        List<String> history = manager.getSearchHistory();
        assertEquals(5, history.size(), "Search history should keep at most 5 entries");
        assertEquals("Query 7", history.get(0));
        assertEquals("Query 3", history.get(4));
        assertFalse(history.contains("Query 1"));
        assertFalse(history.contains("Query 2"));
    }

    @Test
    public void testDuplicateMovesToFront() {
        manager.addSearch("Park");
        manager.addSearch("Museum");
        manager.addSearch("Cafe");
        manager.addSearch("Park");

        List<String> history = manager.getSearchHistory();
        assertEquals(3, history.size(), "Duplicates should not increase history size");
        assertEquals("Park", history.get(0), "Repeated search should move to the front");
        assertEquals("Cafe", history.get(1));
        assertEquals("Museum", history.get(2));
    }

    @Test
    public void testBlankAndNullIgnored() {
        manager.addSearch(null);
        manager.addSearch("");
        manager.addSearch("   ");

        assertTrue(manager.getSearchHistory().isEmpty(), "Null or blank queries should be ignored");
    }

    @Test
    public void testClear() {
        manager.addSearch("Park");
        manager.addSearch("Museum");
        manager.clear();

        assertTrue(manager.getSearchHistory().isEmpty(), "Search history should be empty after clear");
    }
}

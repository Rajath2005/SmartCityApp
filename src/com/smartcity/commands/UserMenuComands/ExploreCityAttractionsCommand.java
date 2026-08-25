package com.smartcity.commands.UserMenuComands;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Scanner;

import com.smartcity.commands.Command;
import com.smartcity.main.SmartCityApp;

/**
 * Displays all city attractions ordered alphabetically by name.
 */
public class ExploreCityAttractionsCommand implements Command {
    private static final int PAGE_SIZE = 5;
    private static final String COUNT_PLACES_QUERY =
            "SELECT COUNT(*) FROM places";
    private static final String SELECT_PLACES_PAGE_QUERY =
            "SELECT * FROM places ORDER BY name ASC, id ASC LIMIT ? OFFSET ?";
    private static final String SELECT_PLACES_BY_CATEGORY_QUERY =
            "SELECT * FROM places ORDER BY category ASC, name ASC, id ASC";

    private Scanner scanner;

    public ExploreCityAttractionsCommand() {
        this(new Scanner(System.in));
    }

    public ExploreCityAttractionsCommand(Scanner scanner) {
        this.scanner = scanner;
    }

    /**
     * Retrieves and prints all attractions from the places database table.
     *
     * <p>
     * If a database connection cannot be established, the command returns
     * without displaying any results. SQL errors are reported to standard
     * output.
     * </p>
     */
    @Override
    public void execute() {
        while (true) {
            System.out.println("\nHow would you like to view?");
            System.out.println("1. 🔤 View all (A-Z)");
            System.out.println("2. 🏷️ View by category");
            System.out.print("Enter your choice: ");

            switch (scanner.nextLine().trim()) {
                case "1":
                    viewPaginated();
                    return;
                case "2":
                    viewByCategory();
                    return;
                default:
                    System.out.println("❌ Invalid choice. Please enter 1 or 2.");
            }
        }
    }

    private void viewPaginated() {
        try (Connection connection = SmartCityApp.getConnectionOrPrintError()) {
            if (connection == null) {
                return;
            }

            int totalPlaces = countPlaces(connection);
            if (totalPlaces == 0) {
                System.out.println("❌ No places available at the moment.");
                return;
            }

            int totalPages = (totalPlaces + PAGE_SIZE - 1) / PAGE_SIZE;
            int page = 0;

            while (true) {
                System.out.println("\n🏙️  ===== ALL CITY ATTRACTIONS "
                        + "(Page " + (page + 1) + " of " + totalPages
                        + ") =====");
                System.out.println("-".repeat(50));

                try (PreparedStatement statement =
                             connection.prepareStatement(SELECT_PLACES_PAGE_QUERY)) {
                    statement.setInt(1, PAGE_SIZE);
                    statement.setInt(2, page * PAGE_SIZE);
                    try (ResultSet resultSet = statement.executeQuery()) {
                        SmartCityApp.placeResultPrintout(resultSet);
                    }
                }

                if (page == totalPages - 1) {
                    System.out.println("🏁 End of results.");
                }

                System.out.print("[N]ext / [B]ack / [Q]uit: ");
                switch (scanner.nextLine().trim().toUpperCase()) {
                    case "N":
                        if (page == totalPages - 1) {
                            System.out.println(
                                    "❌ You are already on the last page.");
                        } else {
                            page++;
                        }
                        break;
                    case "B":
                        if (page == 0) {
                            System.out.println(
                                    "❌ You are already on the first page.");
                        } else {
                            page--;
                        }
                        break;
                    case "Q":
                        return;
                    default:
                        System.out.println(
                                "❌ Invalid choice. Please enter N, B or Q.");
                }
            }
        } catch (SQLException e) {
            System.out.println("❌ Error: Failed to fetch places from database.");
            System.out.println("   Error message: " + e.getMessage());
        }
    }

    private int countPlaces(Connection connection) throws SQLException {
        try (PreparedStatement statement =
                     connection.prepareStatement(COUNT_PLACES_QUERY);
                ResultSet resultSet = statement.executeQuery()) {
            return resultSet.next() ? resultSet.getInt(1) : 0;
        }
    }

    private void viewByCategory() {
        try (Connection connection = SmartCityApp.getConnectionOrPrintError()) {
            if (connection == null) {
                return;
            }

            try (PreparedStatement statement =
                         connection.prepareStatement(SELECT_PLACES_BY_CATEGORY_QUERY);
                    ResultSet resultSet = statement.executeQuery()) {
                String currentCategory = null;
                while (resultSet.next()) {
                    String category = resultSet.getString("category");
                    if (currentCategory == null
                            || !currentCategory.equalsIgnoreCase(category)) {
                        currentCategory = category;
                        System.out.println(
                                "\n🏷️ " + category.toUpperCase());
                        System.out.println("-----------");
                    }
                    System.out.println(
                            "📍 " + resultSet.getString("name"));
                    System.out.println(
                            "   Location: " + resultSet.getString("location"));
                    System.out.println(
                            "   Description: "
                                    + resultSet.getString("description"));
                }
                if (currentCategory == null) {
                    System.out.println(
                            "❌ No places available at the moment.");
                }
            }
        } catch (SQLException e) {
            System.out.println("❌ Error: Failed to fetch places from database.");
            System.out.println("   Error message: " + e.getMessage());
        }
    }
}
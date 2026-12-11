package com.smartcity.commands.UserMenuComands;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Scanner;

import com.smartcity.commands.Command;
import com.smartcity.main.SmartCityApp;

public class ViewPlaceDetailsCommand implements Command {

    private static final String SELECT_PLACE_BY_ID_QUERY =
            "SELECT * FROM places WHERE id = ?";

    private final Scanner scanner;

    public ViewPlaceDetailsCommand(Scanner scanner) {
        this.scanner = scanner;
    }

    @Override
    public void execute() {
        System.out.print("\nEnter place ID to view details: ");
        int placeId;
        try {
            placeId = Integer.parseInt(scanner.nextLine().trim());
        } catch (NumberFormatException e) {
            System.out.println("❌ Invalid ID. Please enter a number.");
            return;
        }

        try (Connection connection = SmartCityApp.getConnectionOrPrintError()) {
            if (connection == null) {
                return;
            }

            try (PreparedStatement statement =
                         connection.prepareStatement(SELECT_PLACE_BY_ID_QUERY)) {
                statement.setInt(1, placeId);
                try (ResultSet resultSet = statement.executeQuery()) {
                    if (!resultSet.next()) {
                        System.out.println(
                                "❌ Error: Place with ID " + placeId + " not found.");
                        return;
                    }

                    System.out.println("\n📖 ===== PLACE DETAILS =====");
                    System.out.println("📍 Place ID: " + resultSet.getInt("id"));
                    System.out.println("   Name: " + resultSet.getString("name"));
                    System.out.println("   Category: "
                            + resultSet.getString("category"));
                    System.out.println("   Location: "
                            + resultSet.getString("location"));
                    System.out.println("   Description: "
                            + resultSet.getString("description"));
                    System.out.println("   Coordinates: "
                            + resultSet.getDouble("latitude") + ", "
                            + resultSet.getDouble("longitude"));
                    System.out.println("-".repeat(50));

                    SmartCityApp.getRecentlyViewedManager().viewPlace(placeId);
                }
            }
        } catch (SQLException e) {
            System.out.println("❌ Error: Failed to fetch place details.");
            System.out.println("   Error message: " + e.getMessage());
        }
    }
}

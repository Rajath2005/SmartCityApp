package com.smartcity.commands.AdminMenuCommands;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Scanner;

import com.smartcity.commands.Command;
import com.smartcity.main.SmartCityApp;

public class UpdatePlaceCommand implements Command {

    private static final String SELECT_PLACE_BY_ID_QUERY =
            "SELECT * FROM places WHERE id = ?";
    private static final String UPDATE_PLACE_QUERY =
            "UPDATE places SET name = ?, category = ?, location = ?, description = ?, "
                    + "latitude = ?, longitude = ? WHERE id = ?";

    private final Scanner scanner;

    public UpdatePlaceCommand(Scanner scanner) {
        this.scanner = scanner;
    }

    @Override
    public void execute() {
        System.out.print("Enter place ID to update: ");
        int placeId;

        try {
            placeId = Integer.parseInt(scanner.nextLine().trim());
        } catch (NumberFormatException e) {
            System.out.println("❌ Error: Place ID must be a number.");
            return;
        }

        try (Connection connection = SmartCityApp.getConnectionOrPrintError()) {
            if (connection == null) {
                return;
            }

            String name;
            String category;
            String location;
            String description;
            double latitude;
            double longitude;

            try (PreparedStatement select =
                         connection.prepareStatement(SELECT_PLACE_BY_ID_QUERY)) {
                select.setInt(1, placeId);
                try (ResultSet result = select.executeQuery()) {
                    if (!result.next()) {
                        System.out.println("❌ Error: Place with ID " + placeId + " not found.");
                        return;
                    }
                    name = result.getString("name");
                    category = result.getString("category");
                    location = result.getString("location");
                    description = result.getString("description");
                    latitude = result.getDouble("latitude");
                    longitude = result.getDouble("longitude");
                }
            }

            name = readOptional("name", name);
            category = readOptional("category", category);
            location = readOptional("location", location);
            description = readOptional("description", description);

            try {
                String latitudeInput = readOptional("latitude", String.valueOf(latitude));
                String longitudeInput = readOptional("longitude", String.valueOf(longitude));
                latitude = Double.parseDouble(latitudeInput);
                longitude = Double.parseDouble(longitudeInput);
            } catch (NumberFormatException e) {
                System.out.println("❌ Error: Latitude and longitude must be numbers.");
                return;
            }

            if (!SmartCityApp.isValidPlaceName(name)
                    || !SmartCityApp.isValidCategory(category)
                    || !SmartCityApp.isValidLocation(location)) {
                System.out.println("❌ Error: Place name, category, and location are required.");
                return;
            }

            try (PreparedStatement update =
                         connection.prepareStatement(UPDATE_PLACE_QUERY)) {
                update.setString(1, name.trim());
                update.setString(2, category.trim());
                update.setString(3, location.trim());
                update.setString(4, description.trim());
                update.setDouble(5, latitude);
                update.setDouble(6, longitude);
                update.setInt(7, placeId);

                if (update.executeUpdate() > 0) {
                    System.out.println("✅ Success! Place updated successfully.");
                } else {
                    System.out.println("❌ Error: Update failed.");
                }
            }
        } catch (SQLException e) {
            System.out.println("❌ Error: Failed to update place.");
            System.out.println("   Error message: " + e.getMessage());
        }
    }

    private String readOptional(String field, String currentValue) {
        System.out.print("Enter new " + field + " (or press Enter to keep current): ");
        String input = scanner.nextLine();
        return input.isBlank() ? currentValue : input;
    }
}
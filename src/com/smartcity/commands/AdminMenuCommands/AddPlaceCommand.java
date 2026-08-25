package com.smartcity.commands.AdminMenuCommands;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.SQLException;
import java.util.Scanner;

import com.smartcity.commands.Command;
import com.smartcity.main.SmartCityApp;

public class AddPlaceCommand implements Command {

    private static final String INSERT_PLACE_QUERY =
            "INSERT INTO places "
                    + "(id, name, category, location, description, latitude, longitude) "
                    + "VALUES (?, ?, ?, ?, ?, ?, ?)";

    private final Scanner scanner;

    public AddPlaceCommand(Scanner scanner) {
        this.scanner = scanner;
    }

    @Override
    public void execute() {
        System.out.println("\n--- Add Place ---");

        System.out.print("Enter place ID: ");
        int id;
        try {
            id = Integer.parseInt(scanner.nextLine().trim());
            if (id <= 0) {
                throw new NumberFormatException();
            }
        } catch (NumberFormatException e) {
            System.out.println("❌ Invalid ID. Please enter a positive number.");
            return;
        }

        System.out.print("Enter place name: ");
        String name = scanner.nextLine();
        System.out.print("Enter category: ");
        String category = scanner.nextLine();
        System.out.print("Enter location: ");
        String location = scanner.nextLine();
        System.out.print("Enter description: ");
        String description = scanner.nextLine();

        double latitude;
        double longitude;
        try {
            System.out.print("Enter latitude: ");
            latitude = Double.parseDouble(scanner.nextLine().trim());
            System.out.print("Enter longitude: ");
            longitude = Double.parseDouble(scanner.nextLine().trim());
        } catch (NumberFormatException e) {
            System.out.println("❌ Error: Latitude and longitude must be numbers.");
            return;
        }

        if (!SmartCityApp.isValidPlaceName(name)) {
            System.out.println("❌ Error: Place name cannot be empty.");
            return;
        }
        if (!SmartCityApp.isValidCategory(category)) {
            System.out.println("❌ Error: Category cannot be empty.");
            return;
        }
        if (!SmartCityApp.isValidLocation(location)) {
            System.out.println("❌ Error: Location cannot be empty.");
            return;
        }
        if (!Double.isFinite(latitude) || latitude < -90.0 || latitude > 90.0) {
            System.out.println("❌ Error: Latitude must be between -90 and 90.");
            return;
        }
        if (!Double.isFinite(longitude) || longitude < -180.0 || longitude > 180.0) {
            System.out.println("❌ Error: Longitude must be between -180 and 180.");
            return;
        }

        try (Connection connection = SmartCityApp.getConnectionOrPrintError()) {
            if (connection == null) {
                return;
            }

            try (PreparedStatement pstmt =
                         connection.prepareStatement(INSERT_PLACE_QUERY)) {
                pstmt.setInt(1, id);
                pstmt.setString(2, name.trim());
                pstmt.setString(3, category.trim());
                pstmt.setString(4, location.trim());
                pstmt.setString(5, description.trim());
                pstmt.setDouble(6, latitude);
                pstmt.setDouble(7, longitude);

                if (pstmt.executeUpdate() > 0) {
                    System.out.println(
                            "✅ Success! Place '" + name.trim() + "' has been added to the city.");
                } else {
                    System.out.println("❌ Error: Failed to add place.");
                }
            }
        } catch (SQLException e) {
            System.out.println("❌ Error: Failed to add place.");
            System.out.println("   Error message: " + e.getMessage());
        }
    }
}
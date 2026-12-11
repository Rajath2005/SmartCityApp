package com.smartcity.commands.AdminMenuCommands;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.SQLException;
import java.util.Scanner;

import com.smartcity.commands.Command;
import com.smartcity.main.SmartCityApp;

public class DeletePlaceCommand implements Command {

    private static final String DELETE_PLACE_QUERY =
            "DELETE FROM places WHERE id = ?";

    private final Scanner scanner;

    public DeletePlaceCommand(Scanner scanner) {
        this.scanner = scanner;
    }

    @Override
    public void execute() {
        System.out.print("Enter place ID to delete: ");
        int placeId;
        try {
            placeId = Integer.parseInt(scanner.nextLine().trim());
            if (placeId <= 0) {
                throw new NumberFormatException();
            }
        } catch (NumberFormatException e) {
            System.out.println("❌ Invalid ID. Please enter a positive number.");
            return;
        }

        try (Connection connection = SmartCityApp.getConnectionOrPrintError()) {
            if (connection == null) {
                return;
            }

            try (PreparedStatement statement =
                         connection.prepareStatement(DELETE_PLACE_QUERY)) {
                statement.setInt(1, placeId);
                int rowsAffected = statement.executeUpdate();
                if (rowsAffected > 0) {
                    System.out.println(
                            "✅ Success! Place with ID " + placeId + " has been deleted.");
                } else {
                    System.out.println(
                            "❌ Error: Place with ID " + placeId + " not found.");
                }
            }
        } catch (SQLException e) {
            System.out.println("❌ Error: Failed to delete place from database.");
            System.out.println("   Error message: " + e.getMessage());
        }
    }
}
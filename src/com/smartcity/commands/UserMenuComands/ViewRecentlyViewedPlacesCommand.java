package com.smartcity.commands.UserMenuComands;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;

import com.smartcity.commands.Command;
import com.smartcity.main.SmartCityApp;

public class ViewRecentlyViewedPlacesCommand implements Command {

    private static final String SELECT_PLACE_BY_ID_QUERY =
            "SELECT * FROM places WHERE id = ?";

    @Override
    public void execute() {
        List<Integer> recentIds =
                SmartCityApp.getRecentlyViewedManager().getRecent();
        if (recentIds.isEmpty()) {
            System.out.println("\n🕒 You haven't viewed any places yet.");
            return;
        }

        System.out.println("\n🕒 ===== RECENTLY VIEWED PLACES =====");
        System.out.println("-".repeat(50));

        try (Connection connection = SmartCityApp.getConnectionOrPrintError()) {
            if (connection == null) {
                return;
            }

            try (PreparedStatement statement =
                         connection.prepareStatement(SELECT_PLACE_BY_ID_QUERY)) {
                for (int id : recentIds) {
                    statement.setInt(1, id);
                    try (ResultSet resultSet = statement.executeQuery()) {
                        if (resultSet.next()) {
                            System.out.println(
                                    "📍 Place ID: " + resultSet.getInt("id"));
                            System.out.println(
                                    "   Name: " + resultSet.getString("name"));
                            System.out.println(
                                    "   Category: "
                                            + resultSet.getString("category"));
                            System.out.println();
                        }
                    }
                }
            }
        } catch (SQLException e) {
            System.out.println(
                    "❌ Error: Failed to fetch recently viewed places.");
            System.out.println("   Error message: " + e.getMessage());
        }
        System.out.println("-".repeat(50));
    }
}

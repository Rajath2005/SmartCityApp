package com.smartcity.commands.MainMenuCommands;

import com.smartcity.commands.Command;

/**
 * Command to exit the application.
 */
public class ExitCommand implements Command {

    @Override
    public void execute() throws Exception {
        System.out.println("Exiting Smart City Guide. Goodbye!");
        System.exit(0);
    }
}

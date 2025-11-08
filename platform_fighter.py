#!/usr/bin/env python3
"""
Terminal Platform Fighter Game
A simple 2-player platform fighter game with ASCII art graphics
"""

import os
import sys
import time
import threading
from collections import deque

try:
    import keyboard
    KEYBOARD_AVAILABLE = True
except ImportError:
    KEYBOARD_AVAILABLE = False
    print("Warning: 'keyboard' library not found. Install with: pip install keyboard")
    print("Falling back to input-based controls (less responsive)")

# Game constants
WIDTH = 80
HEIGHT = 24
GROUND_LEVEL = HEIGHT - 3
PLATFORM_Y = HEIGHT - 8
PLATFORM_WIDTH = 20
PLATFORM_X = WIDTH // 2 - PLATFORM_WIDTH // 2

# Player 1 controls: A/D for movement, W for jump, S for attack
# Player 2 controls: Left/Right arrows, Up for jump, Down for attack

class Player:
    def __init__(self, x, y, name, color_code=""):
        self.x = x
        self.y = y
        self.name = name
        self.color = color_code
        self.velocity_x = 0
        self.velocity_y = 0
        self.on_ground = False
        self.health = 100
        self.facing = 1  # 1 for right, -1 for left
        self.attacking = False
        self.attack_timer = 0
        self.attack_hit = False  # Track if this attack already hit
        self.width = 5
        self.height = 4
        
    def get_ascii_art(self):
        """Returns ASCII art representation of the player"""
        if self.attacking:
            return [
                "  ⚔  ",
                " (o_o)",
                "  | | ",
                " / \\ "
            ]
        else:
            return [
                "  O  ",
                " /|\\ ",
                " / \\ ",
                "     "
            ]
    
    def update(self, other_player):
        """Update player physics and state"""
        # Gravity
        if not self.on_ground:
            self.velocity_y += 0.5
        
        # Update position
        self.x += self.velocity_x
        self.y += self.velocity_y
        
        # Ground collision
        if self.y >= GROUND_LEVEL - self.height:
            self.y = GROUND_LEVEL - self.height
            self.velocity_y = 0
            self.on_ground = True
        else:
            self.on_ground = False
        
        # Platform collision
        if (PLATFORM_X <= self.x + self.width // 2 <= PLATFORM_X + PLATFORM_WIDTH and
            PLATFORM_Y - self.height <= self.y <= PLATFORM_Y):
            self.y = PLATFORM_Y - self.height
            self.velocity_y = 0
            self.on_ground = True
        
        # Boundary collision
        if self.x < 0:
            self.x = 0
            self.velocity_x = 0
        if self.x + self.width > WIDTH:
            self.x = WIDTH - self.width
            self.velocity_x = 0
        
        # Friction
        self.velocity_x *= 0.8
        
        # Attack timer
        if self.attacking:
            self.attack_timer -= 1
            # Check if attack hit (check during active attack frames)
            if self.attack_timer > 5 and not self.attack_hit:  # Check during first half of attack
                self.check_attack_hit(other_player)
            if self.attack_timer <= 0:
                self.attacking = False
                self.attack_hit = False
    
    def check_attack_hit(self, other):
        """Check if attack hit the other player"""
        if not self.attacking or self.attack_hit:
            return
        
        # Attack range
        attack_range = 3
        attack_x = self.x + (self.width // 2) + (self.facing * attack_range)
        
        # Check if other player is in range
        other_center = other.x + other.width // 2
        if abs(attack_x - other_center) < 3 and abs(self.y - other.y) < 4:
            other.health = max(0, other.health - 10)  # Prevent negative health
            other.velocity_x += self.facing * 2
            other.velocity_y -= 1
            self.attack_hit = True  # Mark that this attack already hit
    
    def jump(self):
        if self.on_ground:
            self.velocity_y = -4
            self.on_ground = False
    
    def attack(self):
        if not self.attacking:
            self.attacking = True
            self.attack_timer = 10
            self.attack_hit = False
    
    def move_left(self):
        self.velocity_x = -2
        self.facing = -1
    
    def move_right(self):
        self.velocity_x = 2
        self.facing = 1


class Game:
    def __init__(self):
        self.player1 = Player(10, GROUND_LEVEL - 4, "Player 1", "\033[94m")  # Blue
        self.player2 = Player(WIDTH - 15, GROUND_LEVEL - 4, "Player 2", "\033[91m")  # Red
        self.running = True
        self.keys_pressed = set()
        self.last_frame_time = time.time()
        
    def clear_screen(self):
        """Clear the terminal screen"""
        os.system('cls' if os.name == 'nt' else 'clear')
    
    def draw_frame(self):
        """Draw the game frame"""
        # Create frame buffer
        frame = [[' ' for _ in range(WIDTH)] for _ in range(HEIGHT)]
        
        # Draw ground
        for x in range(WIDTH):
            frame[GROUND_LEVEL][x] = '═'
        
        # Draw platform
        for x in range(PLATFORM_WIDTH):
            if PLATFORM_X + x < WIDTH:
                frame[PLATFORM_Y][PLATFORM_X + x] = '═'
        
        # Draw players
        self.draw_player(frame, self.player1)
        self.draw_player(frame, self.player2)
        
        # Draw health bars
        health_bar1 = self.get_health_bar(self.player1.health)
        health_bar2 = self.get_health_bar(self.player2.health)
        
        # Convert frame to string
        output = []
        output.append("╔" + "═" * (WIDTH - 2) + "╗")
        output.append("║" + " " * (WIDTH - 2) + "║")
        
        for row in frame:
            output.append("║" + ''.join(row) + "║")
        
        output.append("║" + " " * (WIDTH - 2) + "║")
        output.append("╚" + "═" * (WIDTH - 2) + "╝")
        output.append("")
        output.append(f"{self.player1.color}Player 1: {health_bar1} {self.player1.health}% \033[0m")
        output.append(f"{self.player2.color}Player 2: {health_bar2} {self.player2.health}% \033[0m")
        output.append("")
        output.append("Player 1: A/D = Move, W = Jump, S = Attack")
        output.append("Player 2: ←/→ = Move, ↑ = Jump, ↓ = Attack")
        output.append("Press 'Q' to quit")
        
        if self.player1.health <= 0:
            output.append("")
            output.append("🎉 PLAYER 2 WINS! 🎉")
            self.running = False
        elif self.player2.health <= 0:
            output.append("")
            output.append("🎉 PLAYER 1 WINS! 🎉")
            self.running = False
        
        return '\n'.join(output)
    
    def draw_player(self, frame, player):
        """Draw a player on the frame"""
        art = player.get_ascii_art()
        px = int(player.x)
        py = int(player.y)
        
        for i, line in enumerate(art):
            y = py + i
            if 0 <= y < HEIGHT:
                for j, char in enumerate(line):
                    x = px + j
                    if 0 <= x < WIDTH and char != ' ':
                        # Mirror if facing left
                        if player.facing == -1:
                            if char == '/':
                                char = '\\'
                            elif char == '\\':
                                char = '/'
                            elif char == '(':
                                char = ')'
                            elif char == ')':
                                char = '('
                        
                        frame[y][x] = char
    
    def get_health_bar(self, health):
        """Get ASCII health bar"""
        bar_length = 20
        filled = int((health / 100) * bar_length)
        bar = '█' * filled + '░' * (bar_length - filled)
        return f"[{bar}]"
    
    def handle_input(self):
        """Handle keyboard input"""
        if not KEYBOARD_AVAILABLE:
            return
        
        # Player 1 controls
        if keyboard.is_pressed('a'):
            self.player1.move_left()
        if keyboard.is_pressed('d'):
            self.player1.move_right()
        if keyboard.is_pressed('w'):
            self.player1.jump()
        if keyboard.is_pressed('s'):
            self.player1.attack()
        
        # Player 2 controls
        if keyboard.is_pressed('left'):
            self.player2.move_left()
        if keyboard.is_pressed('right'):
            self.player2.move_right()
        if keyboard.is_pressed('up'):
            self.player2.jump()
        if keyboard.is_pressed('down'):
            self.player2.attack()
        
        # Quit
        if keyboard.is_pressed('q'):
            self.running = False
    
    def update(self):
        """Update game state"""
        self.handle_input()
        self.player1.update(self.player2)
        self.player2.update(self.player1)
    
    def run(self):
        """Main game loop"""
        print("Starting Platform Fighter Game...")
        print("Make sure both players are ready!")
        time.sleep(2)
        
        while self.running:
            self.clear_screen()
            self.update()
            print(self.draw_frame())
            
            # Frame rate control
            current_time = time.time()
            elapsed = current_time - self.last_frame_time
            target_fps = 30
            sleep_time = max(0, (1.0 / target_fps) - elapsed)
            time.sleep(sleep_time)
            self.last_frame_time = time.time()
            
            # Check win condition
            if self.player1.health <= 0 or self.player2.health <= 0:
                time.sleep(2)
                break
        
        self.clear_screen()
        print(self.draw_frame())
        print("\nGame Over! Thanks for playing!")


def main():
    """Main entry point"""
    if not KEYBOARD_AVAILABLE:
        print("ERROR: 'keyboard' library is required for this game.")
        print("Install it with: pip install keyboard")
        print("\nNote: On Linux, you may need to run with sudo.")
        print("On Windows, you may need administrator privileges.")
        sys.exit(1)
    
    game = Game()
    try:
        game.run()
    except KeyboardInterrupt:
        print("\n\nGame interrupted. Goodbye!")
    except Exception as e:
        print(f"\n\nError: {e}")
        import traceback
        traceback.print_exc()


if __name__ == "__main__":
    main()


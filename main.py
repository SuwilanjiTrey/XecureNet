import subprocess
import threading
import getpass
import os
import time
import sys

# ===== CONFIG =====
FLASK_VENV_PY = "Backend/dependencies/linux/bin/python"
FLASK_APP_PATH = "Backend/Server.py"
FRONTEND_PATH = os.path.abspath(os.path.dirname(__file__))

# ===== DEBUG FUNCTIONS =====
def check_virtual_env():
    """Check if virtual environment exists and is working"""
    print("\n🔍 DEBUGGING VIRTUAL ENVIRONMENT...")
    
    # Check if the Python executable exists
    if not os.path.exists(FLASK_VENV_PY):
        print(f"❌ Virtual environment Python not found at: {FLASK_VENV_PY}")
        return False
    
    print(f"✅ Virtual environment Python found at: {FLASK_VENV_PY}")
    
    # Check if it's executable
    if not os.access(FLASK_VENV_PY, os.X_OK):
        print(f"❌ Python executable is not executable: {FLASK_VENV_PY}")
        return False
    
    print(f"✅ Python executable has execute permissions")
    
    # Test the Python executable
    try:
        result = subprocess.run(
            [FLASK_VENV_PY, "--version"],
            capture_output=True,
            text=True,
            timeout=10
        )
        if result.returncode == 0:
            print(f"✅ Python version: {result.stdout.strip()}")
        else:
            print(f"❌ Python version check failed: {result.stderr.strip()}")
            return False
    except subprocess.TimeoutExpired:
        print("❌ Python version check timed out")
        return False
    except Exception as e:
        print(f"❌ Error checking Python version: {e}")
        return False
    
    # Test importing basic modules
    try:
        result = subprocess.run(
            [FLASK_VENV_PY, "-c", "import sys; print('Python path:', sys.executable)"],
            capture_output=True,
            text=True,
            timeout=10
        )
        if result.returncode == 0:
            print(f"✅ Python import test: {result.stdout.strip()}")
        else:
            print(f"❌ Python import test failed: {result.stderr.strip()}")
            return False
    except Exception as e:
        print(f"❌ Error testing Python imports: {e}")
        return False
    
    return True

def check_flask_app():
    """Check if Flask app file exists"""
    print("\n🔍 DEBUGGING FLASK APP...")
    
    if not os.path.exists(FLASK_APP_PATH):
        print(f"❌ Flask app not found at: {FLASK_APP_PATH}")
        return False
    
    print(f"✅ Flask app found at: {FLASK_APP_PATH}")
    
    # Check if we can read the file
    try:
        with open(FLASK_APP_PATH, 'r') as f:
            content = f.read(100)  # Read first 100 chars
            print(f"✅ Flask app is readable. First 100 chars: {content[:50]}...")
    except Exception as e:
        print(f"❌ Error reading Flask app: {e}")
        return False
    
    return True

def check_frontend():
    """Check if frontend directory exists"""
    print("\n🔍 DEBUGGING FRONTEND...")
    
    if not os.path.exists(FRONTEND_PATH):
        print(f"❌ Frontend directory not found at: {FRONTEND_PATH}")
        return False
    
    print(f"✅ Frontend directory found at: {FRONTEND_PATH}")
    
    # Check for package.json
    package_json_path = os.path.join(FRONTEND_PATH, "package.json")
    if not os.path.exists(package_json_path):
        print(f"❌ package.json not found at: {package_json_path}")
        return False
    
    print(f"✅ package.json found")
    
    # Check if node_modules exists
    node_modules_path = os.path.join(FRONTEND_PATH, "node_modules")
    if not os.path.exists(node_modules_path):
        print(f"⚠️ node_modules not found at: {node_modules_path}")
        print("   You may need to run 'npm install' in the frontend directory")
    else:
        print(f"✅ node_modules found")
    
    return True

def test_flask_startup():
    """Test if Flask can start without errors"""
    print("\n🔍 TESTING FLASK STARTUP...")
    
    try:
        # Test Flask import and basic startup
        test_command = f"{FLASK_VENV_PY} -c \"import flask; print('Flask import successful')\""
        result = subprocess.run(
            test_command,
            shell=True,
            capture_output=True,
            text=True,
            timeout=15
        )
        
        if result.returncode == 0:
            print(f"✅ Flask import test: {result.stdout.strip()}")
        else:
            print(f"❌ Flask import test failed: {result.stderr.strip()}")
            return False
            
    except Exception as e:
        print(f"❌ Error testing Flask startup: {e}")
        return False
    
    return True

# ===== IMPROVED COMMAND RUNNER =====
def run_process_debug(command, name, cwd=None, input_text=None):
    """Enhanced process runner with better error handling"""
    try:
        print(f"🔁 Starting {name}...")
        print(f"   Command: {command}")
        print(f"   Working directory: {cwd or 'current directory'}")
        
        process = subprocess.Popen(
            command,
            shell=True,
            cwd=cwd,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,  # Combine stderr with stdout
            stdin=subprocess.PIPE if input_text else None,
            text=True,
            executable='/bin/bash'
        )
        
        # If input (e.g., sudo password), send it
        if input_text:
            process.stdin.write(input_text + '\n')
            process.stdin.flush()
            process.stdin.close()
        
        # Stream output live with timeout
        output_lines = []
        start_time = time.time()
        
        while True:
            line = process.stdout.readline()
            if not line:
                break
                
            line = line.strip()
            if line:
                print(f"[{name}] {line}")
                output_lines.append(line)
            
            # Check if process is still running
            if process.poll() is not None:
                break
                
            # Timeout after 60 seconds for startup
            if time.time() - start_time > 60:
                print(f"⚠️ {name} startup timeout (60s), but process may still be running")
                break
        
        # Don't wait indefinitely for long-running services
        if name in ["React", "Flask"]:
            print(f"🔄 {name} appears to be running (background service)")
        else:
            process.wait()
            if process.returncode == 0:
                print(f"✅ {name} finished successfully.")
            else:
                print(f"❌ {name} exited with code {process.returncode}.")
                
    except Exception as e:
        print(f"⚠️ Error while running {name}: {e}")

# ===== SERVICE FUNCTIONS =====
def start_npm():
    run_process_debug("npm start", "React", cwd=FRONTEND_PATH)

def start_flask():
    run_process_debug(f"{FLASK_VENV_PY} {FLASK_APP_PATH}", "Flask")

def start_sql(password):
    run_process_debug("sudo -S systemctl start mariadb", "MariaDB", input_text=password)

# ===== MAIN THREAD =====
if __name__ == "__main__":
    print("🚀 DEVELOPMENT ENVIRONMENT LAUNCHER")
    print("=" * 50)
    
    # Run all checks first
    checks_passed = True
    checks_passed &= check_virtual_env()
    checks_passed &= check_flask_app()
    checks_passed &= check_frontend()
    
    if checks_passed:
        checks_passed &= test_flask_startup()
    
    if not checks_passed:
        print("\n❌ Some checks failed. Please fix the issues above before starting services.")
        sys.exit(1)
    
    print("\n✅ All checks passed! Starting services...")
    print("=" * 50)
    
    # Get sudo password
    print("🔐 Enter your sudo password to start MariaDB:")
    sudo_pw = getpass.getpass("Password: ")
    
    # Start services in threads
    threads = [
        threading.Thread(target=start_sql, args=(sudo_pw,)),
        threading.Thread(target=start_flask),
        threading.Thread(target=start_npm)
    ]
    
    # Start threads with delays
    for i, t in enumerate(threads):
        t.daemon = True  # Make threads daemon so they don't block exit
        t.start()
        time.sleep(2)  # Give each service time to start
        print(f"🔄 Service {i+1}/3 started...")
    
    print("\n🎉 All services have been started!")
    print("📝 Check the output above for any errors.")
    print("🔄 Services are running in the background.")
    print("💡 Press Ctrl+C to stop all services.")
    
    try:
        # Keep main thread alive
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("\n🛑 Stopping all services...")
        # Threads will be terminated when main process exits

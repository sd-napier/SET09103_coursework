# SET09103_coursework

#### This project constitutes source code for the SET09103 - Advanced Web Technologies module at Edinburgh Napier University

Unauthorised use of this code is **PROHIBITED**

###### Prerequisite steps
In order to run the web application successfully, there are steps that need to be taken that deviate from the standard workflow taught in the module.
(This also assumes that you have Python3 installed on your system. If not, follow  the instructions [here](https://www.python.org/downloads/release/python-3152/) for Mac or Linux to do so before proceeding. If on Linux, use your package manager to install.

There are two reasons for this:
- there are Python libraries included in the project that need synchronisation with UV in order that the app runs correctly
- the project has been set up in a non-standard way that deviates from instructions taught in the coursework, due to the above

As such, the steps to follow are:
1. Download the source code of the application from https://github.com/sd-napier/SET09103_coursework
2. Extract the folder to either your desktop or to your home folder in Mac or Linux. For Windows, I recommend the same, as using a system folder will throw permissions errors
3. Install UV on your system, instructions can be found here [here](https://docs.astral.sh/uv/getting-started/installation/#__tabbed_1_1)
4. Once UV is installed, from the terminal/command line change directory into the extracted project folder. On Mac and Linux (assuming a user name of "Simon" and the folder is in the Home directory, this would be along the lines of `cd /home/Simon/SET09103_coursework-master`
5. Once in there, type `uv sync`. This should synchronise/install the prerequisite libraries (pyproj and pandas), and also install Flask
7. Change directory again, this time going into the newly created `.venv` folder, which by default on Mac and Linux will be hidden. To do this, type `cd .venv/bin`. Note: if you need to verify it exists, enable "Show hidden files" in your file manager
8. Once in the `bin` directory, type `source activate`, or `source activate.fish` *only* if you are using the Fish shell
9. You should now see an appended `(set09103-coursework)` tag in your terminal, on the left of terminal prompt. This means you've successfully activated the virtual environment needed to run the web application
10. Now change two directory levels up. On Linux and Mac, this involves typing `cd ../../`. This should bring you back into the project root folder, i.e. SET09103_coursework
11. At this point, run the following command in the terminal to get the project running/get the web app running: `uv run flask --app main run`. If you need debug information (which I recommend), run it with `uv run flask --app main run --debug`
12. In the event the app does not run, or you receive error messages due to missing dependencies, then cd into the `.venv` folder, and type `uv pip install flask, pandas, pyproj`. This should install the missing dependencies. Rerun Step 11 and go to Step 13
13. The app should now be running, and you can access it by opening a browser of your choice (although I recommend a Chrome-based one such as Brave, Vivaldi, Chrome/Chromium), and typing `http://localhost:5000` in the address bar
14. The project will now render properly, and you should be able to navigate the website as needed

###### Side note
There is a Python file called "initial_ingest.py" in the root folder. This was created to ingest the datasheets (.csv files) provided as part of the coursework, transform them into SQL, automatically create the database tables/columns corresponding to the datasheet columns, and populate the tables, such that the dashboards in the site have data to pull from the database via API endpoints.

If the dashboards are not showing on the Dashboards page, the likelihood is that the database table are corrupted.
This is where the file comes in handy, go to the root folder of the project and type `uv run python initial_ingest.py`

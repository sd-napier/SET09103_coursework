from flask import Flask, g, url_for, render_template, request, jsonify
import json
import sqlite3
import initial_ingest
import pandas as pd
import configparser
import logging

from logging.handlers import RotatingFileHandler

database_location = "var/database.db"

app = Flask(__name__)
app.secret_key = 'y5de1b65b9aac2d1d128abb1a795fa46b18ad0a2d873d88dc202ac593a55676c8ad'

@app.route("/")
def root():
    return render_template("index.html")


@app.route("/dashboards")
def dashboards():
    return render_template("dashboards.html")

@app.route("/dashboards/map")
def dashboards_map():
    return render_template("map.html")

@app.route("/dashboards/fish_sizes")
def dashboards_fish_sizes():
    this_route = url_for('dashboards_fish_sizes')
    app.logger.info(this_route)
    return render_template("fish_sizes.html")


@app.route("/dataset-upload")
def upload():
    return render_template("upload.html")


@app.route("/dataset-search")
def search():
    return render_template("search.html")

"""
@app.route("api/get_map")
def get_map_data()
"""

#Getter API that sends joined data to fish_sizes.html
@app.route("/api/fish_sizes", methods=['GET'])
def get_fish_sizes():
    conn = sqlite3.connect(database_location)

    query = """
        SELECT
            lengths.SITE_ID,
            sites.SITE_NAME,
            sites.REGION,
            lengths.SURVEY_ID,
            lengths.EVENT_DATE,
            lengths.SPECIES_NAME,
            lengths.FISH_LENGTH
        FROM lengths
        INNER JOIN sites
            ON lengths.SITE_ID = sites.SITE_ID
        WHERE lengths.FISH_LENGTH IS NOT NULL
    """

    fish_size_data = pd.read_sql_query(query, conn)

    """This bit needs some clarification. Because pandas/pd
    reads queries as dataframes, need to convert to a dictionary
    using to_dict, and then 'orient="records"' ensures that every row
    is returned as a single data item/row"""

    json_size_data = fish_size_data.to_dict(orient="records")
    return_data = jsonify(json_size_data)

    conn.close()

    return return_data


def init(app):
    config = configparser.ConfigParser()

    try:
        config_location = "etc/logging.cfg"
        config.read(config_location)

        app.config['log_file'] = config.get("logging", "name")
        app.config['log_location'] = config.get("logging", "location")
        app.config['log_level'] = config.get("logging", "level")
    except:
        print("Could not read configs from: ", config_location)

def logs(app):
    log_pathname = app.config['log_location'] + app.config['log_file']

    file_handler = RotatingFileHandler(
        log_pathname,
        maxBytes=1024 * 1024 * 10,
        backupCount=1024
    )

    file_handler.setLevel(app.config['log_level'])

    formatter = logging.Formatter(
        "%(levelname)s | %(asctime)s | %(module)s | %(funcName)s | %(message)s"
    )

    file_handler.setFormatter(formatter)
    app.logger.setLevel(app.config['log_level'])
    app.logger.addHandler(file_handler)

init(app)
logs(app)
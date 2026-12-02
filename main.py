from flask import Flask, g, url_for, render_template, request, jsonify, flash
from pyproj import Transformer
from logging.handlers import RotatingFileHandler

import json
import sqlite3
import initial_ingest
import pandas as pd
import configparser
import logging


app = Flask(__name__)
app.secret_key = 'y5de1b65b9aac2d1d128abb1a795fa46b18ad0a2d873d88dc202ac593a55676c8ad'

#Database connector for dashboards and dataset export
def connect_to_db():
    try:
        database_location = "var/database.db"
        conn = sqlite3.connect(database_location)
        return conn
    except error:
        flash("Could not connect to the database.", "error")
        app.logger.error("Database connection failed: %s", error)
        return None

#Index page route
@app.route("/")
def root():
    this_route = url_for('root')
    app.logger.info(this_route)
    return render_template("index.html")

#Dashboards page route
@app.route("/dashboards")
def dashboards():
    this_route = url_for('dashboards')
    app.logger.info(t"Dashboard page requested")
    chart = request.args.get("chart", "diversity")
    app.logger.info("Selected dashboard chart: " + chart)
    return render_template("dashboards.html", chart=chart)

#Dataset export route
@app.route("/dataset-export")
def export():
    this_route = url_for('export')
    app.logger.info(this_route)
    return render_template("export.html")

#API that returns joined species diversity data
@app.route("/apis/diversity", methods=['GET'])
def get_diversity():
    conn = connect_to_db()
    query = """
        SELECT
            sites.SITE_NAME AS site,
            counts.SPECIES_NAME AS species,
            SUM(counts.ALL_RUNS) AS fish_count
        FROM counts
        INNER JOIN sites
            ON counts.SITE_ID = sites.SITE_ID
        WHERE counts.SPECIES_NAME IS NOT NULL
            AND counts.ALL_RUNS IS NOT NULL
        GROUP BY
            sites.SITE_NAME,
            counts.SPECIES_NAME
    """
    fish_diversity = pd.read_sql_query(query, conn)
    conn.close()
    """This bit needs some clarification. Because pandas/pd
    reads queries as dataframes, need to convert to a dictionary
    using to_dict, and then 'orient="records"' ensures that every row
    is returned as a single data item/row"""
    json_diversity = fish_diversity.to_dict(orient='records')
    return_data = jsonify(json_diversity)
    return return_data

#API to pull location data and return it
@app.route("/apis/get_locations", methods=['GET'])
def get_locations():
    conn = connect_to_db()
    query = """
        SELECT
            sites.SITE_ID,
            sites.SITE_NAME,
            sites.SITE_RANKED_EASTING,
            sites.SITE_RANKED_NORTHING,
            lengths.SPECIES_NAME
        FROM lengths
        INNER JOIN sites
            ON lengths.SITE_ID = sites.SITE_ID
        WHERE lengths.FISH_LENGTH IS NOT NULL
    """
    locations = pd.read_sql_query(query, conn)
    conn.close()

    """This bit needs some clarification. Because pandas/pd
    reads queries as dataframes, need to convert to a dictionary
    using to_dict, and then 'orient="records"' ensures that every row
    is returned as a single data item/row"""
    json_location_data = locations.to_dict(orient='records')

    #Using pyproj (Transformer) here to transform coordinates from easting and northing to
    #longitude and latitude, which is required by D3.js
    transformer = Transformer.from_crs("EPSG:27700", "EPSG:4326", always_xy=True)
    
    # Loop through the list of records (dictionaries)
    for row in json_location_data:
        lon, lat = transformer.transform(
            row['SITE_RANKED_EASTING'], 
            row['SITE_RANKED_NORTHING']
        )
        row['latitude'] = lat
        row['longitude'] = lon
    return jsonify(json_location_data)


#Pulled from Lab 5 (attributed to Dr Simon Wells). Meaningful production logging
def init (app):
    config = configparser.ConfigParser()
    try :
        config_location = "etc/logging.cfg"
        config.read(config_location)
        app.config['DEBUG'] = config.get("config","debug")
        app.config['ip_address'] = config.get("config", "ip_address")
        app.config['port'] = config.get("config", "port")
        app.config['url'] = config.get("config", "url")
        app.config['log_file'] = config.get("logging", "name")
        app.config['log_location'] = config.get("logging", "location")
        app.config['log_level'] = config.get("logging", "level")
    except :
        print ("Could not read configs from: ", config_location)
init (app)

#Handles log rotation
def logs(app):
    log_pathname = app.config['log_location'] + app.config['log_file']
    file_handler = RotatingFileHandler(
        log_pathname,
        maxBytes=1024 * 1024 * 10,
        backupCount=10
    )
    file_handler.setLevel(app.config['log_level'])
    formatter = logging.Formatter(
        "%(levelname)s | %(asctime)s | %(module)s | %(funcName)s | %(message)s"
    )
    file_handler.setFormatter(formatter)
    app.logger.setLevel(app.config['log_level'])
    app.logger.addHandler(file_handler)

#Initalises logging and rotation of log files
init(app)
logs(app)
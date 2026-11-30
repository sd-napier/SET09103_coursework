from flask import Flask, g, url_for, render_template, request, jsonify
from pyproj import Transformer
from logging.handlers import RotatingFileHandler

import json
import sqlite3
import initial_ingest
import pandas as pd
import configparser
import logging





def connect_to_db():
    database_location = "var/database.db"
    conn = sqlite3.connect(database_location)
    return conn

app = Flask(__name__)
app.secret_key = 'y5de1b65b9aac2d1d128abb1a795fa46b18ad0a2d873d88dc202ac593a55676c8ad'

@app.route("/")
def root():
    this_route = url_for('root')
    app.logger.info(this_route)
    return render_template("index.html")


@app.route("/dashboards")
def dashboards():
    this_route = url_for('dashboards')
    app.logger.info(this_route)
    return render_template("dashboards.html")

@app.route("/dashboards/map")
def dashboards_map():
    this_route = url_for('dashboards_map')
    app.logger.info(this_route)
    return render_template("map.html")

@app.route("/dashboards/fish_sizes")
def dashboards_fish_sizes():
    this_route = url_for('dashboards_fish_sizes')
    app.logger.info(this_route)
    return render_template("fish_sizes.html")

@app.route("/dashboards/diversity")
def dashboards_diversity():
    this_route = url_for('dashboards_diversity')
    app.logger.info(this_route)
    return render_template("diversity.html")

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
@app.route("/apis/fish_sizes", methods=['GET'])
def get_fish_sizes():
    conn = connect_to_db()
    query = """
        SELECT DISTINCT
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
    conn.close()

    """This bit needs some clarification. Because pandas/pd
    reads queries as dataframes, need to convert to a dictionary
    using to_dict, and then 'orient="records"' ensures that every row
    is returned as a single data item/row"""

    json_size_data = fish_size_data.to_dict(orient='records')
    return_data = jsonify(json_size_data)
    return return_data


#Getter API that sends joined data to fish_sizes.html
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

  # Convert from rows of site/species/count into columns per species
    chart_data = fish_diversity.pivot(
        index="site",
        columns="species",
        values="fish_count"
    ).fillna(0).reset_index()

    """This bit needs some clarification. Because pandas/pd
    reads queries as dataframes, need to convert to a dictionary
    using to_dict, and then 'orient="records"' ensures that every row
    is returned as a single data item/row"""

    json_diversity = fish_diversity.to_dict(orient='records')
    return_data = jsonify(json_diversity)
    return return_data


@app.route("/dashboards/locations")
def locations():
    return render_template("maps.html")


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


#Whittle down the search terms here, keep it as a cursory search. Do the same for the two other tables
@app.route("/search", methods=["GET", "POST"])
def search_vents():
    results = []
    
    if request.method == "POST":
        name = request.form.get("name", "").strip()
        location = request.form.get("location", "").strip()
        vent_type = request.form.get("type", "").strip()
        min_depth = request.form.get("min_depth", "").strip()
        max_depth = request.form.get("max_depth", "").strip()
        min_year = request.form.get("min_year", "").strip()
        max_year = request.form.get("max_year", "").strip()

        query = "SELECT id, name, location, type, depth_metres, discovery_year FROM vents WHERE 1=1"
        parameters = []

        if name:
            query += " AND name LIKE ?"
            parameters.append(f"%{name}%")
        if location:
            query += " AND location LIKE ?"
            parameters.append(f"%{location}%")
        if vent_type:
            query += " AND type = ?"
            parameters.append(vent_type)
        if min_depth:
            query += " AND depth_metres >= ?"
            parameters.append(float(min_depth))
        if max_depth:
            query += " AND depth_metres <= ?"
            parameters.append(float(max_depth))
        if min_year:
            query += " AND discovery_year >= ?"
            parameters.append(int(min_year))
        if max_year:
            query += " AND discovery_year <= ?"
            parameters.append(int(max_year))

            connect_to_db()
            conn.row_factory = sqlite3.Row
            cursor = conn.cursor()
            cursor.execute(query, parameters)
            results = cursor.fetchall()

    # Pass 'results' (and 'request.form' if you want to keep search boxes filled)
    return render_template("results.html", vents=results)

#Pulled from Lab 5 (attributed to Dr Simon Wells)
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
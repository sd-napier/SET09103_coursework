from flask import Flask, g, url_for, render_template, request, jsonify
import json, sqlite3, initial_ingest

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


@app.route("/dataset-upload")
def upload():
    return render_template("upload.html")


@app.route("/dataset-search")
def search():
    return render_template("search.html")
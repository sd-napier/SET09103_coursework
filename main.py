from flask import Flask, g, url_for, render_template, request, jsonify
import json

app = Flask(__name__)

@app.route("/")
def root():
    return render_template("index.html")


@app.route("/dashboards")
def dashboards():
    return render_template("dashboards.html")


@app.route("/dataset-upload")
def upload():
    return render_template("upload.html")


@app.route("/dataset-search")
def search():
    return render_template("search.html")
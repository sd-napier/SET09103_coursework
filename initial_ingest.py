import pandas as pd
import sqlite3

def initial_data_ingest():
    #This part reads the data from the respective .csv files into pandas
    #dataframes
    sites_data = pd.read_csv("var/datasheets/FW_Fish_Sites_2026-09-20.csv")
    counts_data = pd.read_csv("var/datasheets/FW_Fish_Counts_2026-09-20.csv")
    lengths_data = pd.read_csv("var/datasheets/FW_Fish_Individual_Lengths_2026-09-20.csv")

    #This part creates a connection to the database

    db_location = 'var/database.db'
    conn = sqlite3.connect(db_location)

    #This part takes the dataframes parsed from the first part of the code,
    #and does two things: creates the appropriate schema and tables using pandas,followed by inserting the data into database.db
    sites_data.to_sql("sites", conn, if_exists="replace", index=False)
    counts_data.to_sql("counts", conn, if_exists="replace", index=False)
    lengths_data.to_sql("lengths", conn, if_exists="replace", index=False)

    conn.close()

initial_data_ingest()
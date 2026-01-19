import json
import math

def generate_map_graph(input_file, output_file):
    with open(input_file, 'r') as f:
        raw_data = json.load(f)

    # 1. Deduplicate: Keep only one entry per unique timestamp
    seen_timestamps = set()
    clean_data = []
    for entry in raw_data:
        if entry['timestamp'] not in seen_timestamps:
            clean_data.append(entry)
            seen_timestamps.add(entry['timestamp'])

    # 2. Extract Nodes: Use Start, End, and any "waypoint" entries
    nodes = []
    
    # Always include the start point
    nodes.append({
        "id": "NODE_0",
        "x": round(clean_data[0]['x'], 2),
        "y": round(clean_data[0]['y'], 2),
        "label": "Entrance"
    })

    # Extract Waypoints (Corners)
    waypoint_count = 1
    for entry in clean_data:
        if entry.get('type') == 'waypoint':
            nodes.append({
                "id": f"NODE_{waypoint_count}",
                "x": round(entry['x'], 2),
                "y": round(entry['y'], 2),
                "label": entry.get('label', f'Turn {waypoint_count}')
            })
            waypoint_count += 1

    # Include the final destination
    nodes.append({
        "id": f"NODE_{waypoint_count}",
        "x": round(clean_data[-1]['x'], 2),
        "y": round(clean_data[-1]['y'], 2),
        "label": "Destination"
    })

    # 3. Create Edges (Hallways)
    edges = []
    for i in range(len(nodes) - 1):
        start_node = nodes[i]
        end_node = nodes[i+1]
        
        # Calculate length using Euclidean distance
        length = math.sqrt((end_node['x'] - start_node['x'])**2 + 
                           (end_node['y'] - start_node['y'])**2)
        
        edges.append({
            "id": f"HALL_{i+1}",
            "from": start_node['id'],
            "to": end_node['id'],
            "length_m": round(length, 2),
            "width_m": 0.6  # Standardizing for your corridor width
        })

    # 4. Final Map Structure
    map_graph = {
        "hospital_name": "SIMS Hospital Prototype",
        "floor": 1,
        "nodes": nodes,
        "hallways": edges
    }

    with open(output_file, 'w') as f:
        json.dump(map_graph, f, indent=4)
    
    print(f"Success! Map generated with {len(nodes)} nodes and {len(edges)} hallways.")

# Run the script
if __name__ == "__main__":
    generate_map_graph('college_route_2.json', 'map_data.json')
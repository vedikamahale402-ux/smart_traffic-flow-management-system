# Placeholder for YOLOv8 Vehicle Detection
def detect_vehicles(frame):
    """
    Simulates object detection in a traffic camera frame.
    In practice, this would run a YOLOv8 model inference.
    """
    return {
        "vehicle_count": 45,
        "types": {"cars": 20, "bikes": 20, "buses": 5},
        "violations": ["wrong_way_detected"]
    }

if __name__ == "__main__":
    print(detect_vehicles(None))

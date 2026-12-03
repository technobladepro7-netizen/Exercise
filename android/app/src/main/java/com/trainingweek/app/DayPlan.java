package com.trainingweek.app;

import java.util.Calendar;

/** Today's session from the same weekly schedule as the planner. */
public final class DayPlan {
    public final String id;
    public final String name;
    public final String category;

    private DayPlan(String id, String name, String category) {
        this.id = id;
        this.name = name;
        this.category = category;
    }

    public static DayPlan today() {
        switch (Calendar.getInstance().get(Calendar.DAY_OF_WEEK)) {
            case Calendar.MONDAY:
                return new DayPlan("mon", "Monday", "Shoulders");
            case Calendar.TUESDAY:
                return new DayPlan("tue", "Tuesday", "Chest");
            case Calendar.WEDNESDAY:
                return new DayPlan("wed", "Wednesday", "Forearms");
            case Calendar.THURSDAY:
                return new DayPlan("thu", "Thursday", "Triceps");
            case Calendar.FRIDAY:
                return new DayPlan("fri", "Friday", "Biceps");
            case Calendar.SATURDAY:
                return new DayPlan("sat", "Saturday", "Back");
            default:
                return new DayPlan("sun", "Sunday", "Rest Day");
        }
    }
}
